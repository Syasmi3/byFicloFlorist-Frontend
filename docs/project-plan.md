# Project Plan Ringkas: by.Ficlo Florist (A26-CS005)

Tenggat: 15 Desember 2026. Alur utama harus jalan end-to-end paling lambat 30 November 2026.

## Tech stack
Rencana di plan: Next.js/React + Tailwind, Supabase (Auth, Postgres, Storage),
Resend/Nodemailer, jsPDF/react-pdf, Vercel. Pengganti yang diizinkan plan: React + Vite.

Kondisi repo tim saat ini (byFicloFlorist-Frontend):
- React + Vite + Tailwind CSS + Axios
- Frontend memanggil backend REST lewat VITE_API_BASE_URL, tidak langsung ke database
- Backend dibuat Syasmi (repo byficloflorist-backend, sudah ter-deploy di Vercel)
- Struktur: src/pages, src/components, src/services, src/context, src/assets
- Admin dan pelanggan satu aplikasi. Rute admin diawali /admin dan dilindungi role.
- Alur Git: branch feat/..., Pull Request, merge ke main oleh Syasmi

## Alur utama
Pelanggan: katalog -> detail produk -> keranjang -> checkout -> transfer BCA dan
unggah bukti -> menunggu verifikasi -> struk digital dan notifikasi -> Pesanan Saya.
Admin: login -> lihat pesanan masuk di dashboard -> verifikasi atau tolak pembayaran
-> ubah status pesanan -> perbarui stok.

## Status pesanan
Menunggu Pembayaran -> Menunggu Verifikasi -> Diproses -> Dikirim -> Selesai
(cabang: Ditolak, Kedaluwarsa)

## Fitur admin
1. Login dan role. Rute admin tidak boleh dibuka akun pelanggan (halaman 403).
2. Dashboard: kartu ringkasan (Menunggu Verifikasi, Total Pesanan, Total Pendapatan,
   Total Produk), pesanan terbaru, stok menipis, info cut-off 14.00 WIB, lonceng notifikasi.
3. Pesanan: daftar dengan tab status dan pencarian nomor pesanan; detail dengan item,
   rincian biaya, riwayat status, bukti bayar, info pelanggan, struk digital.
   Aksi: Verifikasi, Tolak (alasan wajib), Ubah ke Dikirim (+ catatan kurir), Tandai Selesai.
4. Produk dan Inventaris: tambah, ubah, hapus, set stok, ambang minimum, peringatan
   stok menipis dan habis. Stok 0 menonaktifkan tombol Pesan di katalog dan
   menyembunyikan item di game. Validasi form.
5. Pengaturan Toko: Umum (rekening BCA, kontak WhatsApp, template email per status)
   dan Operasional (cut-off 14.00 WIB, batas waktu bayar, tarif ongkir per zona,
   jasa rangkai, kode unik transfer).
6. Struk digital bernomor BFYYYYMMDDXXXX, terbit hanya setelah pembayaran
   terverifikasi; dapat dilihat, diunduh PDF, dan dikirim email.
7. Notifikasi web (lonceng) dan email di setiap perubahan status.
8. Laporan penjualan harian/bulanan dan produk terlaris (tambahan, bukan wajib).

## Aturan bisnis
- Cut-off 14.00 WIB: pesanan setelah itu dijadwalkan besok.
- Pesanan lewat batas bayar menjadi Kedaluwarsa otomatis dan stok dilepas.
- Bukti bayar JPG/PNG/PDF maksimal 5 MB, hanya pemilik pesanan dan admin yang bisa membuka.
- Total transfer = subtotal + ongkir + jasa rangkai (jika ada) + kode unik.
- Ongkir per zona diatur admin lewat Pengaturan, bukan API kurir.
- Nilai contoh (rekening, tarif zona, batas bayar 24 jam, kode unik Rp 1-99) berasal dari
  desain dan BELUM dikonfirmasi admin by.Ficlo. Simpan di satu file config.

## Data contoh (harus konsisten antar halaman)
Total Pesanan 256, Total Produk 48. Nomor pesanan format BFYYYYMMDDXXXX, tahun 2026,
contoh BF202611150131 (Bloom Box Peony, ongkir Zona 1 Rp 10.000, kode unik Rp 87,
total transfer Rp 420.087).

## Tidak dikerjakan
Payment gateway otomatis, ongkir dan resi otomatis via API kurir, review dan rating,
voucher/promo, multi-role admin, aplikasi mobile, verifikasi email, pengelolaan testimoni.

## Aturan menulis kode
- Teks Bahasa Indonesia. Responsif sampai lebar 360 px.
- Pakai ulang komponen dan token tema yang sudah ada. Pemanggilan API hanya di src/services.
- Jangan menebak endpoint backend; tandai TODO. Jangan commit file .env.
- Akun demo admin hanya untuk uji coba dan harus dihapus sebelum rilis.