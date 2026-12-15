// Logika game Create Your Bouquet (dipindah dari bouquet-project/js/app.js tim DS).
// Semua elemen dicari di dalam `root`, dan semua event dilepas lewat fungsi cleanup.
import { A, WR, B, Z, PAP, PB, PF, PR, PRW, WN, CATS, WRAP_KEYS } from './bouquetData'
import { USE_MOCK } from '../../config/features'
import api from '../../services/api'
import './bouquetExtra.css'

export function initBouquetGame(root, { onOrder } = {}) {
  const ac = new AbortController()
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ac.signal })
  const $ = (id) => root.querySelector('#' + id)

  const G = (id) => A.find((a) => a.id === id)
  let items = [], sel = null, zc = 0, pap = 0, cat = 'main', order = null, uid = 0

  // Stok & harga dari Inventaris admin (GET /game/items, hanya item aktif yang stoknya > 0).
  // null = belum/ tidak bisa dimuat -> game tetap bisa dimainkan tanpa batas stok.
  let inv = null
  const left = (key) => (inv ? inv[key]?.stock ?? 0 : Infinity)
  const used = (key) => items.filter((i) => G(i.id).key === key).length
  const priceOf = (a) => inv?.[a.key]?.price ?? PR[a.name]
  const wrapPrice = (k) => inv?.[WRAP_KEYS[k]]?.price ?? PRW[k]
  const wrapOk = (k) => left(WRAP_KEYS[k]) > 0
  const stockNote = (n) => (n === Infinity ? '' : n <= 0 ? '<em class="stk out">Habis</em>' : n <= 5 ? '<em class="stk low">Sisa ' + n + '</em>' : '')

  const sc = $('sc'), wrap = $('wrap')
  sc.innerHTML = ''
  $('wp').innerHTML = ''

  // Toolbar baru: putar bebas, ukuran, susunan lapisan, balik, duplikat, hapus
  const toolsEl = $('tools')
  const prevToolsHTML = toolsEl.innerHTML
  toolsEl.classList.add('tools2')
  toolsEl.innerHTML = `
    <div class="tg tg-rot"><span class="tl">Putar</span>
      <div class="tr">
        <button type="button" data-a="rl" aria-label="Putar kiri 15 derajat">↺</button>
        <input type="range" id="rot" min="-180" max="180" step="1" value="0" aria-label="Rotasi">
        <button type="button" data-a="rr" aria-label="Putar kanan 15 derajat">↻</button>
        <output id="rotv">0°</output>
        <button type="button" data-a="r0" title="Luruskan">Lurus</button>
      </div></div>
    <div class="tg"><span class="tl">Ukuran</span>
      <div class="tr">
        <button type="button" data-a="sm" aria-label="Kecilkan">−</button>
        <button type="button" data-a="bg" aria-label="Besarkan">+</button>
      </div></div>
    <div class="tg"><span class="tl">Lapisan</span>
      <div class="tr">
        <button type="button" data-a="back" title="Paling belakang">⤓ Belakang</button>
        <button type="button" data-a="dn" title="Mundur satu lapis">↓</button>
        <button type="button" data-a="up" title="Maju satu lapis">↑</button>
        <button type="button" data-a="fr" title="Paling depan">⤒ Depan</button>
      </div></div>
    <div class="tg"><span class="tl">Lainnya</span>
      <div class="tr">
        <button type="button" data-a="fl" title="Cerminkan">⇋ Balik</button>
        <button type="button" data-a="dup" title="Gandakan">⧉ Duplikat</button>
        <button type="button" data-a="del" class="danger" title="Hapus (tombol Delete)">🗑 Hapus</button>
      </div></div>`
  const hintEl = toolsEl.nextElementSibling
  const prevHint = hintEl ? hintEl.textContent : ''
  if (hintEl) hintEl.textContent = 'Ketuk untuk memilih, seret untuk memindah, seret ⟳ untuk memutar (tahan Shift = per 15°). Pintasan: Q/E putar, [ ] lapisan, Delete hapus.'
  const rotEl = $('rot'), rotV = $('rotv')
  const norm = (r) => ((((r + 180) % 360) + 360) % 360) - 180
  function syncRot() {
    const v = sel ? Math.round(norm(sel.r)) : 0
    rotEl.value = v
    rotV.textContent = v + '°'
  }

  // Lapisan: bunga/daun/pengisi satu kelompok (di dalam pembungkus),
  // pita & aksesoris satu kelompok (selalu di atas pembungkus).
  const isFlower = (it) => ['main', 'fill', 'leaf'].includes(G(it.id).cat)
  const groupOf = (it) => items.filter((i) => isFlower(i) === isFlower(it)).sort((a, b) => a.z - b.z)
  function relayer(list, flower) {
    list.forEach((it, i) => { it.z = (flower ? 10 : 600) + i; draw(it) })
  }

  const NS = 'http://www.w3.org/2000/svg'
  function mkPaper(cls, d, z) {
    const s = document.createElementNS(NS, 'svg')
    s.setAttribute('viewBox', '0 0 600 760')
    s.style.zIndex = z
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', d)
    p.setAttribute('stroke', '#0002')
    p.setAttribute('stroke-width', '2')
    p.id = cls
    s.append(p)
    sc.append(s)
    return p
  }
  const pb = mkPaper('pb', PB, 1), pf = mkPaper('pf', PF, 500)

  let wr = null, wsel = 0
  const WH = 540
  const mk = (z) => {
    const e = document.createElement('img')
    e.alt = ''
    e.style.cssText = 'position:absolute;display:none;pointer-events:none;z-index:' + z
    sc.append(e)
    return e
  }
  const wb = mk(1), wf = mk(500)
  const fl = document.createElement('div')
  fl.style.cssText = 'position:absolute;left:0;top:0;width:600px;height:760px;z-index:2;pointer-events:none'
  sc.append(fl)

  const wd = (w, c) => 'M' + c.pts.map((p) => p[0] * w + ' ' + p[1] * WH).join('L') + 'L' + w + ' ' + WH + 'L0 ' + WH + 'Z'
  const wg = (i) => { const c = WR[i], w = (c.w * WH) / c.h; return { c, w, l: 300 - w / 2, t: 752 - WH } }
  const ay = () => (wr == null ? 610 : wg(wr).t + (WR[wr].pts.find((p) => p[0] === 0.5)[1] + 0.1) * WH)
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID')

  function setPaper(i) { pap = i; pb.setAttribute('fill', PAP[i][0]); pf.setAttribute('fill', PAP[i][1]) }
  function setWrap(k) {
    const old = ay()
    if (k < 3) { wr = null; setPaper(k) } else wr = k - 3
    const has = wr != null
    pb.parentNode.style.display = pf.parentNode.style.display = has ? 'none' : ''
    ;[wb, wf].forEach((e) => { e.style.display = has ? 'block' : 'none' })
    if (has) {
      const g = wg(wr)
      ;[wb, wf].forEach((e) => {
        e.src = g.c.src; e.style.left = g.l + 'px'; e.style.top = g.t + 'px'
        e.style.width = g.w + 'px'; e.style.height = WH + 'px'
      })
      wf.style.clipPath = "path('" + wd(g.w, g.c) + "')"
    }
    const dy = ay() - old
    items.forEach((i) => { if (G(i.id).cat !== 'acc') { i.y += dy; draw(i) } })
    wsel = k
    tot()
    root.querySelectorAll('#wp button').forEach((b, j) => b.setAttribute('aria-pressed', j === k))
  }
  function wpick() {
    const w = $('wp')
    w.innerHTML = ''
    ;[['Pink', '#f2a0ba'], ['Hijau', '#7fb594'], ['Krem', '#f3e3c3']].forEach(([n, c], j) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.innerHTML = '<span style="width:44px;height:44px;border-radius:50%;background:' + c + ';display:block;margin:10px 0"></span><span>' + n + '</span><small>' + rp(wrapPrice(j)) + '</small>' + stockNote(left(WRAP_KEYS[j]))
      b.disabled = !wrapOk(j)
      b.setAttribute('aria-pressed', j === wsel)
      b.onclick = () => setWrap(j)
      w.append(b)
    })
    WR.forEach((c, j) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.innerHTML = '<img alt="" style="height:64px" src="' + c.src + '"><span>' + c.name + '</span><small>' + rp(wrapPrice(j + 3)) + '</small>' + stockNote(left(WRAP_KEYS[j + 3]))
      b.disabled = !wrapOk(j + 3)
      b.setAttribute('aria-pressed', j + 3 === wsel)
      b.onclick = () => setWrap(j + 3)
      w.append(b)
    })
  }
  function fit() { const k = wrap.clientWidth / 600; sc.style.transform = 'scale(' + k + ')'; return k }
  const ro = new ResizeObserver(fit)
  ro.observe(wrap)

  function bill() {
    const m = {}
    items.forEach((i) => { const a = G(i.id); m[a.name] = m[a.name] || { a, q: 0 }; m[a.name].q++ })
    const L = Object.values(m).map(({ a, q }) => [a.name + ' ×' + q, priceOf(a) * q])
    L.unshift(['Pembungkus: ' + (wsel < 3 ? WN[wsel] : WR[wsel - 3].name), wrapPrice(wsel)])
    return { L, T: L.reduce((s, l) => s + l[1], 0) }
  }
  function tot() { $('tot').innerHTML = '<span>Total harga</span><span>' + rp(bill().T) + '</span>' }

  const ANG = [0, -12, 12, -24, 24, -35, 35, -6, 6, -18, 18, -30, 30]
  function add(id) {
    if (items.length >= 30) return
    if (used(G(id).key) >= left(G(id).key)) { flash(G(id).name); return }
    const a = G(id), n = items.filter((i) => G(i.id).cat === a.cat).length
    const it = { u: ++uid, id, s: 1, r: 0, f: 1, z: Z[a.cat] + ++zc, x: 300, y: ay() }
    if (['main', 'fill', 'leaf'].includes(a.cat)) {
      const k = a.cat === 'leaf' ? 1.3 : a.cat === 'fill' ? 1.1 : 0.9
      it.r = ANG[n % 13] * k + (Math.random() * 6 - 3)
      it.x = 300 + Math.random() * 10 - 5
      it.s = a.cat === 'leaf' ? 1.08 : 0.95 + Math.random() * 0.15
      if (wr != null) it.r *= 0.8
    } else if (a.cat === 'ribbon') { it.x = 300; it.y = ay() - 35 }
    else if (a.name.startsWith('Kartu')) { it.x = 150; it.y = 660; it.r = -8; it.t = 'Selamat ya!' }
    else { it.x = 470; it.y = 650 }
    const e = document.createElement('div')
    e.className = 'it'
    e.innerHTML = '<img alt="' + a.name + '" src="' + a.src + '">'
    const host = ['main', 'fill', 'leaf'].includes(a.cat) ? fl : sc
    if (a.box) { const t = document.createElement('div'); t.className = 'tx'; e.append(t); it.tx = t }
    const rh = document.createElement('div')
    rh.className = 'rh'
    rh.title = 'Seret untuk memutar'
    e.append(rh)
    it.e = e
    host.append(e)
    // susun default: daun di belakang, pengisi, lalu bunga utama; pita di bawah aksesoris
    const flower = ['main', 'fill', 'leaf'].includes(a.cat)
    const list = items.filter((i) => isFlower(i) === flower).sort((p, q) => p.z - q.z)
    let idx = -1
    list.forEach((i, k) => { if (Z[G(i.id).cat] <= Z[a.cat]) idx = k })
    list.splice(idx + 1, 0, it)
    items.push(it)
    bind(it); bindRotate(it, rh); relayer(list, flower); select(it); check()
    return it
  }
  function draw(it) {
    const a = G(it.id), b = B[a.cat], w = a.w * b * it.s, h = a.h * b * it.s, e = it.e
    const flower = ['main', 'fill', 'leaf'].includes(a.cat)
    e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.zIndex = it.z
    if (flower) { e.style.left = it.x - a.ax * w + 'px'; e.style.top = it.y - h + 'px'; e.style.transformOrigin = a.ax * w + 'px ' + h + 'px' }
    else { e.style.left = it.x - w / 2 + 'px'; e.style.top = it.y - h / 2 + 'px'; e.style.transformOrigin = '50% 50%' }
    e.style.transform = 'rotate(' + it.r + 'deg) scaleX(' + it.f + ')'
    if (it.tx) {
      const x = a.box
      Object.assign(it.tx.style, {
        left: x[0] * 100 + '%', top: x[1] * 100 + '%', width: (x[2] - x[0]) * 100 + '%', height: (x[3] - x[1]) * 100 + '%',
        fontSize: h * 0.17 + 'px', transform: 'scaleX(' + it.f + ')',
      })
      it.tx.textContent = it.t || ''
    }
  }
  function bind(it) {
    const e = it.e
    on(e, 'pointerdown', (ev) => {
      ev.preventDefault()
      select(it)
      const k = fit(), sx = ev.clientX, sy = ev.clientY, ox = it.x, oy = it.y
      e.setPointerCapture(ev.pointerId)
      e.style.cursor = 'grabbing'
      const mv = (m) => {
        it.x = Math.max(0, Math.min(600, ox + (m.clientX - sx) / k))
        it.y = Math.max(0, Math.min(760, oy + (m.clientY - sy) / k))
        draw(it); check()
      }
      const up = () => { e.removeEventListener('pointermove', mv); e.removeEventListener('pointerup', up); e.style.cursor = '' }
      e.addEventListener('pointermove', mv)
      e.addEventListener('pointerup', up)
    })
  }
  function bindRotate(it, rh) {
    on(rh, 'pointerdown', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      select(it)
      const k = fit(), wr0 = wrap.getBoundingClientRect()
      const px = wr0.left + it.x * k, py = wr0.top + it.y * k
      rh.setPointerCapture(ev.pointerId)
      const mv = (m) => {
        let r = (Math.atan2(m.clientY - py, m.clientX - px) * 180) / Math.PI + 90
        if (m.shiftKey) r = Math.round(r / 15) * 15
        it.r = norm(r)
        draw(it); syncRot()
      }
      const up = () => { rh.removeEventListener('pointermove', mv); rh.removeEventListener('pointerup', up) }
      rh.addEventListener('pointermove', mv)
      rh.addEventListener('pointerup', up)
    })
  }
  function select(it) {
    sel = it
    items.forEach((i) => i.e.classList.toggle('sel', i === it))
    const m = $('msg')
    m.hidden = !(it && it.tx)
    if (it && it.tx) $('mt').value = it.t || ''
    root.querySelectorAll('#tools button, #tools input').forEach((b) => { b.disabled = !it })
    syncRot()
  }
  on(wrap, 'pointerdown', (e) => { if (e.target === wrap || e.target === sc) select(null) })
  on(rotEl, 'input', () => { if (sel) { sel.r = Number(rotEl.value); rotV.textContent = rotEl.value + '°'; draw(sel) } })
  on($('mt'), 'input', (e) => { if (sel && sel.tx) { sel.t = e.target.value; draw(sel) } })
  on($('tools'), 'click', (e) => {
    const btn = e.target.closest('button')
    const a = btn && btn.dataset.a
    if (!a || !sel) return
    if (a === 'rl') sel.r = norm(sel.r - 15)
    if (a === 'rr') sel.r = norm(sel.r + 15)
    if (a === 'r0') sel.r = 0
    if (a === 'sm') sel.s = Math.max(0.4, sel.s / 1.1)
    if (a === 'bg') sel.s = Math.min(2.4, sel.s * 1.1)
    if (a === 'fl') sel.f *= -1
    if (['fr', 'back', 'up', 'dn'].includes(a)) {
      const list = groupOf(sel), i = list.indexOf(sel)
      list.splice(i, 1)
      if (a === 'fr') list.push(sel)
      if (a === 'back') list.unshift(sel)
      if (a === 'up') list.splice(Math.min(list.length, i + 1), 0, sel)
      if (a === 'dn') list.splice(Math.max(0, i - 1), 0, sel)
      relayer(list, isFlower(sel))
    }
    if (a === 'dup') {
      const src = sel, c = add(src.id)
      if (c) { Object.assign(c, { s: src.s, r: src.r, f: src.f, x: Math.min(600, src.x + 24), y: Math.min(760, src.y + 12), t: src.t }); draw(c); select(c) }
      check(); return
    }
    if (a === 'del') { sel.e.remove(); items = items.filter((i) => i !== sel); select(null); check(); return }
    draw(sel); syncRot(); check()
  })
  on(document, 'keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel && tag !== 'TEXTAREA' && tag !== 'INPUT') {
      root.querySelector('[data-a=del]').click()
    }
    if (!sel || tag === 'TEXTAREA' || tag === 'INPUT') return
    const map = { ']': 'up', '[': 'dn', 'q': 'rl', 'e': 'rr' }
    const act = map[e.key.toLowerCase ? e.key.toLowerCase() : e.key]
    if (act) { e.preventDefault(); root.querySelector('[data-a=' + act + ']').click() }
  })

  function tabs() {
    const t = $('tabs')
    t.innerHTML = ''
    CATS.forEach(([k, n]) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = n
      b.setAttribute('role', 'tab')
      b.setAttribute('aria-selected', k === cat)
      b.onclick = () => { cat = k; tabs() }
      t.append(b)
    })
    const g = $('grid')
    g.innerHTML = ''
    A.filter((a) => a.cat === cat).forEach((a) => {
      const b = document.createElement('button')
      b.type = 'button'
      const n = left(a.key) - used(a.key)
      b.innerHTML = '<img alt="" src="' + a.src + '"><span>' + a.name + '</span><small>' + rp(priceOf(a)) + '</small>' + stockNote(n)
      b.disabled = n <= 0
      b.onclick = () => add(a.id)
      g.append(b)
    })
  }

  const nm = (n) => items.filter((i) => G(i.id).name === n).length
  const ct = (c) => items.filter((i) => G(i.id).cat === c).length
  const card = () => items.filter((i) => G(i.id).name.startsWith('Kartu')).length
  const ORD = [
    { t: 'Wisuda sahabat', d: 'Kejutan manis untuk yang baru lulus.', r: [['3 bunga utama', () => ct('main') >= 3], ['1 bunga pengisi', () => ct('fill') >= 1], ['1 dedaunan', () => ct('leaf') >= 1], ['Pita pink', () => nm('Pita Pink') > 0], ['Boneka wisuda', () => nm('Boneka Wisuda') > 0], ['Kartu ucapan', () => card() > 0]] },
    { t: 'Untuk ibu tercinta', d: 'Lembut, penuh peony, dan wangi segar.', r: [['2 peony', () => nm('Peony') >= 2], ['1 mawar', () => nm('Mawar') >= 1], ['Baby’s Breath', () => nm('Baby’s Breath') > 0], ['Eucalyptus', () => nm('Eucalyptus') > 0], ['Pita cream', () => nm('Pita Cream') > 0]] },
    { t: 'Cinta pertama', d: 'Merah merona dengan daun rimbun.', r: [['3 mawar', () => nm('Mawar') >= 3], ['Ruscus', () => nm('Ruscus') > 0], ['Limonium', () => nm('Limonium') > 0], ['Pita merah', () => nm('Pita Merah') > 0], ['Kartu ucapan', () => card() > 0]] },
    { t: 'Taman pink', d: 'Tiga bunga pink dalam satu pelukan.', r: [['Lily', () => nm('Lily') > 0], ['Tulip', () => nm('Tulip') > 0], ['Peony', () => nm('Peony') > 0], ['Daun apa saja', () => ct('leaf') > 0], ['Pita pink', () => nm('Pita Pink') > 0]] },
    { t: 'Pagi yang cerah', d: 'Hangat kuning bersama hijau segar.', r: [['2 bunga matahari', () => nm('Bunga Matahari') >= 2], ['Solidago atau Statice', () => nm('Solidago') + nm('Statice') > 0], ['Ruscus atau Eucalyptus', () => nm('Ruscus') + nm('Eucalyptus') > 0], ['Pita putih atau cream', () => nm('Pita Putih') + nm('Pita Cream') > 0]] },
  ]
  // perbarui label "Sisa n" / "Habis" di grid setelah item ditambah/dihapus
  function refreshStock() {
    const g = $('grid')
    A.filter((a) => a.cat === cat).forEach((a, j) => {
      const b = g.children[j]
      if (!b) return
      const n = left(a.key) - used(a.key)
      b.disabled = n <= 0
      b.querySelector('.stk')?.remove()
      b.insertAdjacentHTML('beforeend', stockNote(n))
    })
  }
  let flashTimer = 0
  function flash(name) {
    const t = $('tot')
    t.dataset.msg = 'Stok ' + name + ' tidak cukup'
    t.classList.add('warn')
    clearTimeout(flashTimer)
    flashTimer = setTimeout(() => t.classList.remove('warn'), 2200)
  }

  function newOrder() { let o; do { o = ORD[Math.floor(Math.random() * ORD.length)] } while (o === order); order = o; check() }
  function check() {
    tot()
    if (inv) refreshStock()
    $('order').innerHTML = '<h2>Tantangan: ' + order.t + '</h2><p>' + order.d + '</p><ul>' +
      order.r.map(([l, f]) => '<li class="' + (f() ? 'ok' : '') + '"><i>' + (f() ? '✓' : '') + '</i><span>' + l + '</span></li>').join('') + '</ul>'
  }

  const imgs = {}
  const wim = WR.map((c) => { const i = new Image(); i.src = c.src; return i })
  A.forEach((a) => { const i = new Image(); i.src = a.src; imgs[a.id] = i })

  function render() {
    const k = 1.5, c = document.createElement('canvas')
    c.width = 600 * k; c.height = 760 * k
    const x = c.getContext('2d')
    x.scale(k, k)
    const g = x.createRadialGradient(300, 260, 10, 300, 260, 520)
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#fde6ec')
    x.fillStyle = g; x.fillRect(0, 0, 600, 760)
    const paper = (d, col) => { const p = new Path2D(d); x.fillStyle = col; x.fill(p); x.strokeStyle = '#0002'; x.lineWidth = 2; x.stroke(p) }
    const dr = (it) => {
      const a = G(it.id), b = B[a.cat], w = a.w * b * it.s, h = a.h * b * it.s, flower = ['main', 'fill', 'leaf'].includes(a.cat)
      x.save()
      x.translate(it.x, it.y); x.rotate((it.r * Math.PI) / 180); x.scale(it.f, 1)
      const ox = flower ? -a.ax * w : -w / 2, oy = flower ? -h : -h / 2
      x.drawImage(imgs[it.id], ox, oy, w, h)
      if (it.tx && it.t) {
        const bx = a.box, fs = h * 0.17
        x.font = '600 ' + fs + 'px Caveat,cursive'; x.fillStyle = '#3a6b4d'; x.textAlign = 'center'
        const cx = ox + ((bx[0] + bx[2]) / 2) * w, mw = (bx[2] - bx[0]) * w
        const ln = []; let cur = ''
        it.t.split(' ').forEach((wd2) => { const t = cur ? cur + ' ' + wd2 : wd2; if (x.measureText(t).width > mw && cur) { ln.push(cur); cur = wd2 } else cur = t })
        ln.push(cur)
        const y0 = oy + ((bx[1] + bx[3]) / 2) * h - (ln.length - 1) * fs * 0.5
        ln.forEach((l, i) => x.fillText(l, cx, y0 + i * fs + fs * 0.3))
      }
      x.restore()
    }
    const s = [...items].sort((a, b) => a.z - b.z)
    const lo = s.filter((i) => i.z < 500), hi = s.filter((i) => i.z >= 500)
    if (wr == null) { paper(PB, PAP[pap][0]); lo.forEach(dr); paper(PF, PAP[pap][1]) }
    else {
      const gg = wg(wr)
      x.drawImage(wim[wr], gg.l, gg.t, gg.w, WH)
      lo.forEach(dr)
      x.save(); x.translate(gg.l, gg.t); x.clip(new Path2D(wd(gg.w, gg.c))); x.drawImage(wim[wr], 0, 0, gg.w, WH); x.restore()
    }
    hi.forEach(dr)
    return c
  }
  // gambar kecil (JPEG) untuk disimpan bersama desain & tampil di keranjang
  function thumb(full) {
    const t = document.createElement('canvas')
    t.width = 300; t.height = 380
    t.getContext('2d').drawImage(full, 0, 0, 300, 380)
    return t.toDataURL('image/jpeg', 0.8)
  }
  // Data desain untuk dipesan: item inventaris (bunga, pita, aksesoris, pembungkus) + jumlahnya.
  function designData(full) {
    const qty = new Map()
    const missing = []
    const push = (key, name) => {
      const id = inv?.[key]?.id
      if (!id) { missing.push(name); return }
      qty.set(id, (qty.get(id) ?? 0) + 1)
    }
    items.forEach((i) => { const a = G(i.id); push(a.key, a.name) })
    push(WRAP_KEYS[wsel], wsel < 3 ? WN[wsel] : WR[wsel - 3].name)
    const cards = items.filter((i) => i.t).map((i) => i.t)
    return {
      name: 'Buket Custom ' + new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      items: [...qty].map(([itemId, q]) => ({ itemId, qty: q })),
      missing: [...new Set(missing)],
      total: bill().T,
      summary: bill().L.map((l) => l[0]).join(', '),
      thumbnail: thumb(full),
      layout: { wrap: wsel, cardText: cards[0] ?? '', items: items.map((i) => ({ id: i.id, x: i.x, y: i.y, r: i.r, s: i.s, f: i.f, z: i.z, t: i.t })) },
    }
  }
  let lastDesign = null

  $('done').onclick = () => {
    select(null)
    const met = order.r.filter(([, f]) => f()).length, total = order.r.length
    const n = met === 0 ? 0 : Math.max(1, Math.round((3 * met) / total))
    $('st').textContent = '★'.repeat(n) + '☆'.repeat(3 - n)
    const empty = items.length === 0
    $('rt').textContent = empty ? 'Buketnya masih kosong' : n === 3 ? 'Buket sempurna!' : n === 2 ? 'Hampir pas, cantik sekali' : n === 1 ? 'Manis, tapi belum sesuai' : 'Cantik! Tapi belum sesuai tantangan'
    $('rd').textContent = empty
      ? 'Tambahkan bunga dulu dari panel kanan, lalu serahkan lagi.'
      : met + ' dari ' + total + ' permintaan tantangan "' + order.t + '" terpenuhi. Tantangan ini cuma untuk seru-seruan, buketmu tetap bisa dipesan.'
    const bl = bill()
    $('bill').innerHTML = bl.L.map((l) => '<div style="display:flex;justify-content:space-between;gap:10px"><span>' + l[0] + '</span><span>' + rp(l[1]) + '</span></div>').join('') +
      '<div style="display:flex;justify-content:space-between;font-weight:800;color:var(--ink);border-top:1px solid var(--line);margin-top:4px;padding-top:4px"><span>Total</span><span>' + rp(bl.T) + '</span></div>'
    const full = render()
    $('ri').src = full.toDataURL('image/png')
    lastDesign = empty ? null : designData(full)
    const ob = $('ord')
    if (ob) {
      ob.hidden = !onOrder || empty
      ob.disabled = false
      ob.textContent = 'Pesan buket ini · ' + rp(bl.T)
    }
    const om = $('ordmsg')
    if (om) om.textContent = ''
    const dlg = $('dlg')
    dlg.querySelectorAll('.petal').forEach((p) => p.remove())
    if (n === 3) {
      for (let i = 0; i < 22; i++) {
        const p = document.createElement('span')
        p.className = 'petal'
        p.textContent = ['🌸', '🌷', '✿', '💮'][i % 4]
        p.style.left = Math.random() * 100 + '%'
        p.style.animationDelay = Math.random() * 0.8 + 's'
        p.style.fontSize = 14 + Math.random() * 14 + 'px'
        dlg.append(p)
      }
    }
    dlg.showModal()
  }
  $('cl').onclick = () => $('dlg').close()
  if ($('ord')) {
    $('ord').onclick = async () => {
      if (!lastDesign || !onOrder) return
      const ob = $('ord'), om = $('ordmsg')
      if (!inv || lastDesign.missing.length) {
        om.textContent = inv
          ? 'Item ini belum tersedia di toko: ' + lastDesign.missing.join(', ') + '. Ganti dengan item lain ya.'
          : 'Stok toko belum termuat. Periksa koneksi lalu muat ulang halaman.'
        return
      }
      ob.disabled = true
      ob.textContent = 'Menyimpan buket...'
      try {
        await onOrder(lastDesign)
      } catch (err) {
        om.textContent = (err && err.message) || 'Buket gagal disimpan. Coba lagi.'
        ob.disabled = false
        ob.textContent = 'Pesan buket ini · ' + rp(lastDesign.total)
      }
    }
  }
  $('clr').onclick = () => { items.forEach((i) => i.e.remove()); items = []; select(null); check() }
  $('nord').onclick = newOrder

  wpick(); setWrap(0); tabs(); select(null); newOrder(); fit()

  if (!USE_MOCK) {
    api.get('/game/items', { signal: ac.signal })
      .then(({ data }) => {
        const list = data?.data?.items ?? []
        inv = Object.fromEntries(list.filter((i) => i.assetKey).map((i) => [i.assetKey, { id: i.id, stock: Number(i.stock) || 0, price: Number(i.price) }]))
        // buang item di kanvas yang ternyata sudah tidak tersedia (mis. stok habis)
        items.filter((i) => used(G(i.id).key) > left(G(i.id).key)).forEach((i) => { i.e.remove(); items = items.filter((x) => x !== i) })
        const firstWrap = WRAP_KEYS.findIndex((_, k) => wrapOk(k))
        if (!wrapOk(wsel) && firstWrap >= 0) setWrap(firstWrap)
        wpick(); tabs(); check()
      })
      .catch(() => { /* backend tidak terjangkau: game tetap jalan dengan harga bawaan */ })
  }

  return () => {
    ac.abort()
    clearTimeout(flashTimer)
    ro.disconnect()
    sc.innerHTML = ''
    $('wp').innerHTML = ''
    toolsEl.classList.remove('tools2')
    toolsEl.innerHTML = prevToolsHTML
    if (hintEl) hintEl.textContent = prevHint
  }
}
