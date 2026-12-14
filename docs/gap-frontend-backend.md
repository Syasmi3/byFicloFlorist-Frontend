# Gap kontrak frontend-backend — Tahap A

Ringkasan API yang tersedia tidak merinci semua field di dalam beberapa objek
respons admin. Frontend sudah memanggil endpoint yang didokumentasikan, tetapi
pemetaan di bawah perlu dikonfirmasi terhadap contoh respons backend sebelum
dianggap sebagai kontrak tetap.

## Dashboard admin

`GET /admin/overview` mencantumkan `today`, `cutoffHour`, `cards`,
`recentOrders`, `topProducts`, `salesRecap`, dan `lowStock`, tetapi tidak
mencantumkan bentuk item atau field turunannya. Frontend saat ini mengharapkan:

- kartu: `label`, `value`/`total`/`amount`, `note`/`description`;
- pesanan terbaru: bentuk pesanan yang sama dengan daftar admin;
- produk terlaris: `name`/`productName`, `sold`/`quantitySold`,
  `revenue`/`totalRevenue`;
- stok menipis: `name`/`productName`, `stock`/`availableStock`,
  `minimum`/`minStock`;
- rekap penjualan: nilai primitif pada objek `salesRecap`.

Tanpa skema rinci `salesRecap`, grafik contoh lama tidak dapat diganti dengan
grafik akurat; halaman menampilkan nilai primitif yang tersedia saja.

## Pesanan admin

`GET /admin/orders` mendokumentasikan query `status`, `q`, `from`, `to`,
`page`, `limit` dan respons berisi `items`, `total`, `page`, `pageSize`,
`counts`, `cards`, tetapi tidak mencantumkan:

- nilai enum wire untuk query `status` atau bentuk key di `counts`;
- field identitas pesanan (ID UUID versus nomor pesanan yang ditampilkan);
- nama field pelanggan, produk, tanggal, status, dan total di item daftar;
- ukuran halaman default atau batas maksimum `limit`.

`GET /admin/orders/:id` hanya dijelaskan sebagai detail pesanan admin, bersama
`cutoffHour` dan `rejectReasons`. Nama field detail yang diperlukan UI belum
dirinci: kontak/alamat pelanggan, item/varian/jumlah/harga, komponen biaya,
metode pembayaran, waktu, riwayat status, catatan penolakan, dan indikator
ketersediaan bukti. Pemetaan frontend saat ini menggunakan nama camelCase yang
lazim (`customer.name`, `items[].quantity`, `shippingFee`, `history`, dan
sejenisnya) serta beberapa padanan; perlu dicocokkan dengan payload aktual.
Status frontend memakai label Indonesia; nilai status yang diterima server
belum dijabarkan sebagai enum.

Respons aksi `verify`, `reject`, `ship`, dan `complete` disebut detail pesanan
terbaru, tetapi tidak menetapkan apakah detail berada langsung di `data` atau
di properti turunan lainnya. Saat ini frontend mengharapkan detail di `data`.
`rejectReasons` yang dikirim dari detail pesanan belum memiliki bentuk yang
didokumentasikan; pilihan UI menggunakan kode yang tercantum di kontrak reject.

## Bukti dan struk

`GET /orders/:id/payment-proof` dan `GET /orders/:id/receipt` didokumentasikan
sebagai respons biner. Ringkasan tidak menetapkan dukungan preview browser atau
nama file PDF; frontend menggunakan `Content-Type` bukti untuk preview dan
nama unduhan `Struk-<id>.pdf`.

`GET /orders/:id/receipt/data` didokumentasikan mengembalikan objek struk tetapi
belum mencantumkan field atau bentuk bertingkatnya. Frontend saat ini
menggunakan pemetaan detail pesanan yang sama untuk merender data struk.

## Tahap B — checkout dan pesanan pelanggan

Endpoint dan body utama (`checkout-info`, `preview`, `orders`, dan
`payment-proof`) tersedia di ringkasan. Bentuk field turunan berikut belum
ditetapkan, sehingga perlu contoh payload dari backend:

- `checkout-info.zones`: frontend mengharapkan setiap zona menyediakan `id`,
  `name` atau `area`, dan `fee`; `deliverySlots` diharapkan berupa string atau
  objek dengan `value`/`label`; item `addOns` diharapkan memiliki `id`, `name`,
  dan `price`.
- Respons `POST /orders/preview`: nama field untuk subtotal, ongkir, biaya
  rangkai, kode unik, dan total tidak dicantumkan. Service mencoba pemetaan
  camelCase (`subtotal`, `shippingFee`, `assemblyFee`/`arrangementFee`,
  `uniqueCode`, `total`) beserta beberapa padanan umum. `quoteToken` disebut
  eksplisit. Jika angka penting tidak tersedia, checkout tidak mengizinkan
  pembuatan pesanan.
- Respons daftar/detail pesanan, create order, upload bukti, dan data struk
  tidak merinci field identitas UUID versus nomor pesanan, nama pelanggan,
  item/harga/kuantitas, status pembayaran, waktu tenggat, maupun bentuk
  `address`/`deliveryMethod`. `orderService` memetakan nama camelCase yang
  dipakai UI (`orderNumber`, `items[].productId`, `unitPrice`, `quantity`,
  `paymentDeadlineAt`, dan variasinya); perlu dicocokkan dengan payload
  aktual.
- API summary tidak mencantumkan informasi rekening (nama bank, nomor rekening,
  nama pemilik). Informasi transfer masih memakai nilai konfigurasi contoh yang
  sudah ada; jangan gunakan untuk transaksi nyata sebelum diganti dengan data
  resmi atau ditambahkan endpoint/field backend.

Frontend membatasi bukti pembayaran hingga 4 MiB sesuai permintaan, sedangkan
ringkasan API menyebut batas middleware 5 MiB dan batas Vercel 4,5 MB.

## Rekomendasi produk

`POST /recommendations` mendokumentasikan `budget`, `theme?`, dan `occasion?`,
serta mewajibkan budget dan minimal tema atau acara. Dokumentasi yang tersedia
tidak menyebut daftar nilai yang valid untuk `theme` maupun `occasion`, dan
tidak ditemukan dokumentasi validator backend di folder frontend. Form
rekomendasi menerima teks tema dan momen tanpa daftar pilihan buatan; konfirmasi
nilai yang diterima perlu diminta dari kontrak/validator backend.
