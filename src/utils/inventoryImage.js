// Gambar item inventaris: foto yang diunggah admin, atau aset game dari tim DS (assetKey, mis. "main-mawar").
const gameAssets = import.meta.glob('../assets/game/**/*.webp', { eager: true, import: 'default' })

const byName = Object.fromEntries(
  Object.entries(gameAssets).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url])
)

export function inventoryImage(item) {
  if (item?.image && /^https?:\/\//.test(item.image)) return item.image
  const key = item?.assetKey
  if (!key) return null
  // wrapping disimpan tanpa awalan di folder aset (mis. "wrapping-kraft-natural" -> kraft-natural.webp)
  return byName[key] ?? byName[key.replace(/^(wrapping|paper)-/, '')] ?? null
}

// Warna bulatan bila item belum punya gambar (mengikuti Figma Inventaris).
const SWATCH = {
  'Bunga fresh': '#C73A63',
  'Bunga artificial': '#F09AB4',
  'Bunga pengisi': '#EFE6D8',
  Daun: '#8FA55E',
  Pembungkus: '#D9B98F',
  Pita: '#E79BB2',
  Aksesori: '#D8BC94',
}
const SWATCH_BG = {
  'Bunga pengisi': '#FDF1D9',
  Daun: '#E8EDDA',
  Pembungkus: '#F5EDE0',
  Aksesori: '#F5EDE0',
}

export const swatchColor = (category) => SWATCH[category] ?? '#E79BB2'
export const swatchBg = (category) => SWATCH_BG[category] ?? '#FBE7EC'
