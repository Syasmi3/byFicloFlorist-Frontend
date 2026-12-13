# Ringkasan API by.Ficlo Florist

Dokumen ini merangkum implementasi route di `src/routes`, controller dan validator yang dipakai aplikasi. Prefix semua endpoint versi API adalah `/api/v1`. Untuk akses lokal, host default ialah `http://localhost:3000`; di deployment, ganti host sesuai URL backend.

## Autentikasi dan format respons

- Endpoint yang meminta login menerima header `Authorization: Bearer <access-token>`. Token adalah JWT bertipe access, diterbitkan ketika login atau verifikasi OTP pendaftaran, dan kedaluwarsa mengikuti konfigurasi `JWT_EXPIRES_IN`.
- Login biasa memberikan role pengguna (umumnya `customer`); `/auth/admin/login` hanya menerima akun terverifikasi dengan role `admin`. Token reset password bukan access-token dan hanya dikirim sebagai `resetToken` ke `/auth/reset-password`.
- Respons JSON sukses umumnya memakai `{ "status": "success", ... }`; data biasanya berada di `data`. Operasi yang mengembalikan koleksi menggunakan `data.items` dan, bila relevan, `total`, `page`, `pageSize`, `facets`, atau `stats`. Endpoint hapus/baca sering mengembalikan `message`. Unduhan bukti bayar dan PDF struk adalah respons biner, bukan JSON.
- Gagal validasi, autentikasi, atau operasi dikirim sebagai respons error (status HTTP non-2xx); bukan bagian dari bentuk respons sukses dalam tabel.

**Role**: `Publik` berarti tanpa login; `Customer` berarti pengguna terautentikasi (endpoint ini juga menerima admin kecuali dinyatakan lain); `Customer/pemilik` berarti hanya pemilik data; `Admin` berarti hanya admin. `Opsional` berarti dapat dipanggil tanpa login, dan token valid menambahkan konteks pengguna.

## Endpoint

Pada kolom request, `—` berarti tidak ada body. Parameter query dan body ditulis eksplisit agar tidak tertukar. `JSON` berlaku kecuali disebut `multipart/form-data`.

### Autentikasi

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| POST | `/api/v1/auth/register` | JSON `{email, password}`; password min. 8 karakter, mengandung huruf dan angka | HTTP 201; `{status, message}` (OTP dikirim ke email) | Tidak / publik | **REGISTER** |
| POST | `/api/v1/auth/verify-otp` | JSON `{email, otp, purpose}`; OTP 5 digit, `purpose`: `register` atau `reset` | Untuk `register`: `{status, data:{token, user}}`; untuk `reset`: `{status, data:{resetToken}}` | Tidak / publik | **REGISTER**, **LOGIN** (token access setelah verifikasi) |
| POST | `/api/v1/auth/resend-otp` | JSON `{email, purpose}` | `{status, message}` | Tidak / publik | — |
| POST | `/api/v1/auth/login` | JSON `{email, password}` | `{status, data:{token, user:{id,email,role,name,phone}}}` | Tidak / publik | **LOGIN** |
| POST | `/api/v1/auth/admin/login` | JSON `{email, password}` | `{status, data:{token, user:{id,email,role,name,phone}}}` | Tidak / publik; kredensial harus milik admin terverifikasi | **LOGIN**, **ADMIN** |
| POST | `/api/v1/auth/forgot-password` | JSON `{email}` | `{status, message}`; pesan tidak membocorkan keberadaan email | Tidak / publik | — |
| POST | `/api/v1/auth/reset-password` | JSON `{email, resetToken, password}` | `{status, message}` | Tidak; token reset diperlukan / publik | — |
| GET | `/api/v1/auth/me` | — | `{status, data:{user:{id,email,role,name,phone}}}` | Ya / Customer atau admin | — |
| PATCH | `/api/v1/auth/me` | JSON minimal satu dari `{name, phone}` | `{status, data:{user:{id,email,role,name,phone}}}` | Ya / Customer atau admin | — |
| POST | `/api/v1/auth/change-password` | JSON `{currentPassword, password}` | `{status, message}` | Ya / Customer atau admin | — |

### Produk, ulasan, dan favorit

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/products` | Query: `search`, `category`, `flowerType`, `occasion`, `color`, `recipient`, `size`, `availability`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` | `{status, data:{items:[produk], total, page, pageSize, facets}}`; produk mencakup harga, gambar, stok, rating, terjual, dan varian | Tidak / publik | **PRODUK**, **STOK** |
| GET | `/api/v1/products/categories` | — | `{status, data:{items:[{value,label,count}]}}` | Tidak / publik | **PRODUK** |
| GET | `/api/v1/products/:id` | Path `id` produk | `{status, data:{...produk, wishlisted, related:[produk]}}` | Opsional / publik atau pengguna login | **PRODUK** |
| GET | `/api/v1/products/:id/reviews` | Query `page`, `limit` | `{status, data:{summary:{average,count,distribution}, items:[ulasan], page, pageSize, canReview}}` | Opsional / publik atau pengguna login | **PRODUK** |
| POST | `/api/v1/products/:id/reviews` | JSON `{rating, comment?}`; rating 1–5 | HTTP 201; `{status, data:{id,rating,comment}}` | Ya / Customer; harus punya pesanan selesai yang memuat produk | **PRODUK** |
| GET | `/api/v1/wishlist` | — | `{status, data:{items:[produk]}}` | Ya / Customer atau admin | **PRODUK** |
| POST | `/api/v1/wishlist/:productId` | Path `productId`; tanpa body | HTTP 201; `{status, message}` | Ya / Customer atau admin | **PRODUK** |
| DELETE | `/api/v1/wishlist/:productId` | Path `productId`; tanpa body | `{status, message}` | Ya / Customer atau admin | **PRODUK** |

### Pesanan dan pembayaran

Untuk body pembuatan/pratinjau pesanan, field yang didukung mencakup `items:[{productId,variantKey?,color?,qty?}]`, `fromCart?`, `designId?`, `addOns:[{id,qty}]`, `deliveryMethod` (`delivery`/`pickup`), `addressId?`, data penerima/alamat manual (`recipientName`, `recipientPhone`, `address`, `districtCity`, `postalCode`, `landmark`), `zoneId?`, `deliveryDate`, `deliverySlot?`, `cardMessage?`, `note?`, `saveAddress?`, `addressLabel?`, dan `quoteToken?`. Untuk membuat pesanan, `deliveryDate` dan data penerima wajib; bila bukan pickup atau alamat tersimpan dipakai, aturan alamat berlaku. Pratinjau menerima bentuk serupa namun tidak mewajibkan field pemesanan.

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/orders/checkout-info` | — | `{status, data:{cutoffHour,afterCutoff,minDate,maxDate,deliverySlots,zones,addOns,assemblyFee,uniqueCodeEnabled,whatsapp}}` | Tidak / publik | **ORDER** |
| POST | `/api/v1/orders/preview` | JSON body pratinjau pesanan (lihat field di atas) | `{status, data:pratinjau total, item, pengiriman, biaya, dan quoteToken}` | Ya / Customer atau admin | **ORDER** |
| POST | `/api/v1/orders` | JSON body pembuatan pesanan (lihat field di atas) | HTTP 201; `{status, data:detail pesanan}` | Ya / Customer atau admin | **ORDER**, **STOK** |
| GET | `/api/v1/orders` | Query `status`, `page`, `limit` | `{status, data:{items:[kartu pesanan],total,page,pageSize}}` | Ya / Customer atau admin; daftar hanya pesanan akun sendiri | **ORDER**, **STATUS PESANAN** |
| GET | `/api/v1/orders/lookup/:number` | Nomor pesanan pada path | `{status, data:detail pesanan}` | Ya / Customer pemilik | **ORDER**, **STATUS PESANAN** |
| GET | `/api/v1/orders/:id` | UUID pesanan pada path | `{status, data:detail pesanan}` | Ya / pemilik atau admin | **ORDER**, **STATUS PESANAN** |
| POST | `/api/v1/orders/:id/payment-proof` | `multipart/form-data`: file `proof`, field `senderName`, `transferDate` (`YYYY-MM-DD`) | `{status, data:detail pesanan/status pembayaran}` | Ya / Customer pemilik | **BUKTI BAYAR**, **ORDER** |
| GET | `/api/v1/orders/:id/payment-proof` | UUID pesanan pada path | Biner bukti pembayaran dengan `Content-Type` sesuai file | Ya / pemilik atau admin | **BUKTI BAYAR** |
| POST | `/api/v1/orders/:id/cancel` | Tanpa body | `{status, data:detail pesanan terbaru}` | Ya / pemilik atau admin | **ORDER**, **STATUS PESANAN**, **STOK** |
| GET | `/api/v1/orders/:id/receipt` | Query opsional `download=1` untuk unduhan | Biner PDF; inline secara default, attachment bila `download=1` | Ya / pemilik atau admin; hanya setelah pembayaran diverifikasi | **ORDER** |
| GET | `/api/v1/orders/:id/receipt/data` | UUID pesanan pada path | `{status, data:objek struk}` | Ya / pemilik atau admin; hanya setelah pembayaran diverifikasi | **ORDER** |
| POST | `/api/v1/orders/:id/receipt/email` | Tanpa body | `{status, message}` | Ya / pemilik atau admin; hanya setelah pembayaran diverifikasi | **ORDER** |

### Admin: ringkasan, laporan, dan verifikasi/status pesanan

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/admin/overview` | — | `{status, data:{today,cutoffHour,cards,recentOrders,topProducts,salesRecap,lowStock}}` | Ya / Admin | **ADMIN**, **STOK** |
| GET | `/api/v1/admin/reports/sales` | Query `granularity` (`daily`/`monthly`), `from?`, `to?` | `{status, data:{granularity,from,to,cards,series,topProducts}}` | Ya / Admin | **ADMIN** |
| GET | `/api/v1/admin/orders` | Query `status`, `q`, `from`, `to`, `page`, `limit` | `{status, data:{items:[pesanan+customer],total,page,pageSize,counts,cards}}` | Ya / Admin | **ADMIN**, **ORDER**, **STATUS PESANAN** |
| GET | `/api/v1/admin/orders/:id` | UUID pesanan pada path | `{status, data:detail pesanan admin,cutoffHour,rejectReasons}` | Ya / Admin | **ADMIN**, **ORDER**, **STATUS PESANAN** |
| POST | `/api/v1/admin/orders/:id/verify` | Tanpa body | `{status, data:detail pesanan terbaru}` | Ya / Admin | **VERIFIKASI ADMIN**, **ORDER**, **STATUS PESANAN** |
| POST | `/api/v1/admin/orders/:id/reject` | JSON `{reasonCode,note}`; kode: `amount_mismatch`, `unreadable`, `wrong_account`, `invalid`, `other` | `{status, data:detail pesanan terbaru}` | Ya / Admin | **VERIFIKASI ADMIN**, **ORDER**, **STATUS PESANAN**, **STOK** |
| POST | `/api/v1/admin/orders/:id/ship` | JSON `{courierNote?}` | `{status, data:detail pesanan terbaru}` | Ya / Admin | **ORDER**, **STATUS PESANAN** |
| POST | `/api/v1/admin/orders/:id/complete` | Tanpa body | `{status, data:detail pesanan terbaru}` | Ya / Admin | **ORDER**, **STATUS PESANAN** |
| POST | `/api/v1/admin/orders/:id/cancel` | Tanpa body | `{status, data:detail pesanan terbaru}` | Ya / Admin | **ORDER**, **STATUS PESANAN**, **STOK** |

### Admin: katalog, gambar, inventaris, dan stok

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/admin/products` | Query `q`, `category`, `status`, `sort`, `page`, `limit` | `{status, data:{items:[produk+status stok],total,page,pageSize,stats}}` | Ya / Admin | **ADMIN**, **PRODUK**, **STOK** |
| POST | `/api/v1/admin/products` | JSON produk: `name`, `category`, `price`; opsional `id`, `ingredients`, `description`, `originalPrice`, `image`, `flowerType`, `occasion`, `color`, `recipient`, `stock`, `minStock`, `bestSeller`, `active`, `variants` | HTTP 201; `{status, data:produk}` | Ya / Admin | **ADMIN**, **PRODUK**, **STOK** |
| GET | `/api/v1/admin/products/:id` | ID produk pada path | `{status, data:produk+status stok}` | Ya / Admin | **ADMIN**, **PRODUK**, **STOK** |
| PATCH | `/api/v1/admin/products/:id` | JSON satu atau lebih field produk yang dapat diubah, termasuk `stock`, `minStock`, atau `variants` | `{status, data:produk terbaru}` | Ya / Admin | **ADMIN**, **PRODUK**, **STOK** |
| DELETE | `/api/v1/admin/products/:id` | ID produk pada path | `{status, message}` | Ya / Admin | **ADMIN**, **PRODUK** |
| POST | `/api/v1/admin/products/:id/images` | `multipart/form-data`: satu file `image` (JPEG/PNG/WebP), maks. 4 MiB | HTTP 201; `{status, data:produk terbaru}` | Ya / Admin | **ADMIN**, **PRODUK** |
| DELETE | `/api/v1/admin/products/:id/images/:index` | Index foto galeri pada path | `{status, data:produk terbaru}` | Ya / Admin | **ADMIN**, **PRODUK** |
| GET | `/api/v1/admin/inventory` | Query `q`, `status`, `page`, `limit` | `{status, data:{items:[item inventaris+stock/locked/sold/status],total,page,pageSize,stats,categories}}` | Ya / Admin | **ADMIN**, **STOK** |
| POST | `/api/v1/admin/inventory` | JSON `{name,category,price,stock?,minStock?,gameType?,image?,assetKey?,active?}` | HTTP 201; `{status, data:item inventaris}` | Ya / Admin | **ADMIN**, **STOK** |
| PATCH | `/api/v1/admin/inventory/:id` | JSON satu atau lebih dari `{name,category,gameType,price,stock,minStock,image,assetKey,active}` | `{status, data:item inventaris terbaru}` | Ya / Admin | **ADMIN**, **STOK** |
| POST | `/api/v1/admin/inventory/:id/adjust` | JSON `{delta}`; bilangan bulat bukan nol, stok akhir tidak boleh negatif | `{status, data:item inventaris terbaru}` | Ya / Admin | **ADMIN**, **STOK** |
| DELETE | `/api/v1/admin/inventory/:id` | ID inventaris pada path | `{status, message}`; item yang terkunci pesanan aktif tidak dapat dihapus | Ya / Admin | **ADMIN**, **STOK** |
| POST | `/api/v1/admin/inventory/:id/image` | `multipart/form-data`: satu file `image` (PNG/WebP), maks. 4 MiB | `{status, data:item inventaris terbaru}` | Ya / Admin | **ADMIN**, **STOK** |
| GET | `/api/v1/admin/add-ons` | — | `{status, data:{items:[add-on]}}` | Ya / Admin | **ADMIN** |
| POST | `/api/v1/admin/add-ons` | JSON `{name,price,image?,stock?,active?}` | HTTP 201; `{status, data:add-on}` | Ya / Admin | **ADMIN** |
| PATCH | `/api/v1/admin/add-ons/:id` | JSON satu atau lebih dari `{name,price,image,stock,active}` | `{status, data:add-on}` | Ya / Admin | **ADMIN** |
| DELETE | `/api/v1/admin/add-ons/:id` | ID add-on pada path | `{status, message}` | Ya / Admin | **ADMIN** |

### Admin: pengaturan toko, zona kirim, dan template email

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/admin/settings` | — | `{status, data:pengaturan toko}` | Ya / Admin | **ADMIN** |
| PUT | `/api/v1/admin/settings` | JSON satu atau lebih dari `{bankName,accountNumber,accountName,whatsappNumber,whatsappEnabled,cutoffHour,paymentDeadlineHours,deliverySlots,assemblyFee,assemblyFeeEnabled,uniqueCodeEnabled,uniqueCodeMin,uniqueCodeMax}` | `{status, data:pengaturan toko terbaru}` | Ya / Admin | **ADMIN** |
| GET | `/api/v1/admin/shipping-zones` | — | `{status, data:{items:[zona]}}` | Ya / Admin | **ADMIN** |
| POST | `/api/v1/admin/shipping-zones` | JSON `{name,area,keywords?,fee,active?}` | HTTP 201; `{status, data:zona}` | Ya / Admin | **ADMIN** |
| PATCH | `/api/v1/admin/shipping-zones/:id` | JSON satu atau lebih dari `{name,area,keywords,fee,active}` | `{status, data:zona}` | Ya / Admin | **ADMIN** |
| DELETE | `/api/v1/admin/shipping-zones/:id` | ID zona pada path | `{status, message}` | Ya / Admin | **ADMIN** |
| GET | `/api/v1/admin/email-templates` | — | `{status, data:{items:[template],variables:[...]}}` | Ya / Admin | **ADMIN** |
| PUT | `/api/v1/admin/email-templates/:key` | JSON satu atau lebih dari `{subject,body,enabled}` | `{status, data:template}` | Ya / Admin | **ADMIN** |

### Game bouquet, FAQ/chat, rekomendasi, dan file

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/game/items` | — | `{status, data:{items:[item stok tersedia],types,assemblyFee}}` | Tidak / publik | **STOK** |
| POST | `/api/v1/game/designs` | JSON `{name,items:[{itemId,qty}],layout?,thumbnail?}` | HTTP 201; `{status, data:desain+item/harga/status stok}` | Ya / Customer atau admin | **STOK** |
| GET | `/api/v1/game/designs` | — | `{status, data:{items:[desain],total}}` | Ya / Customer atau admin; hanya desain akun sendiri | **STOK** |
| GET | `/api/v1/game/designs/:id` | UUID desain pada path | `{status, data:desain+item/harga/status stok}` | Ya / pemilik | **STOK** |
| PUT | `/api/v1/game/designs/:id` | JSON `{name,items:[{itemId,qty}],layout?,thumbnail?}` | `{status, data:desain terbaru}` | Ya / pemilik | **STOK** |
| DELETE | `/api/v1/game/designs/:id` | UUID desain pada path | `{status, message}` | Ya / pemilik | — |
| GET | `/api/v1/faqs` | — | `{status, data:{items:[{id,category,question,answer,escalate}],quickReplies}}` | Tidak / publik | — |
| POST | `/api/v1/chat/message` | JSON `{message,sessionId?}`; pesan maks. 500 karakter | `{status, data:{sessionId,reply,source,quickReplies,...}}` (field tambahan seperti FAQ, login, atau WhatsApp bergantung hasil) | Opsional / publik atau pengguna login | **STATUS PESANAN** (lookup nomor hanya untuk pemilik yang login) |
| POST | `/api/v1/recommendations` | JSON `{budget,theme?,occasion?}`; wajib budget dan minimal tema atau acara | `{status, data:{items:[produk+score/reason],source,degraded,message}}` | Opsional / publik atau pengguna login | **PRODUK** |
| GET | `/api/v1/files/:id` | ID file pada path | Biner gambar dengan MIME tersimpan; hanya file gambar katalog/inventaris yang dapat diakses | Tidak / publik; bukti bayar tidak disediakan di endpoint ini | — |

### Toko: pengiriman, dashboard, keranjang, alamat

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/shipping/zones` | — | `{status, data:{items:[zona aktif]}}` | Tidak / publik | — |
| POST | `/api/v1/shipping/quote` | JSON `{districtCity?}` atau `{zoneId}` | `{status, data:{zone,fee}}` | Tidak / publik | — |
| GET | `/api/v1/me/dashboard` | — | `{status, data:{greetingName,cart,runningOrders,needPayment,designs,recentOrders}}` | Ya / Customer atau admin | **ORDER**, **STATUS PESANAN** |
| GET | `/api/v1/cart` | — | `{status, data:{items:[item keranjang],summary}}` | Ya / Customer atau admin | **PRODUK**, **STOK** |
| POST | `/api/v1/cart/items` | JSON `{productId,variantKey?,color?,qty?}` | HTTP 201; `{status, data:{items,summary}}` | Ya / Customer atau admin | **PRODUK**, **STOK** |
| PATCH | `/api/v1/cart/items/:id` | JSON `{qty}` | `{status, data:{items,summary}}` | Ya / pemilik item | **STOK** |
| DELETE | `/api/v1/cart/items/:id` | ID item keranjang pada path | `{status, data:{items,summary}}` | Ya / pemilik item | — |
| DELETE | `/api/v1/cart` | — | `{status, data:{items:[],summary}}` | Ya / Customer atau admin | — |
| GET | `/api/v1/addresses` | — | `{status, data:{items:[alamat]}}` | Ya / Customer atau admin | — |
| POST | `/api/v1/addresses` | JSON `{recipientName,phone,street,districtCity,label?,postalCode?,landmark?,isDefault?}` | HTTP 201; `{status, data:alamat}` | Ya / Customer atau admin | — |
| PATCH | `/api/v1/addresses/:id` | JSON satu atau lebih field alamat (`label`, `recipientName`, `phone`, `street`, `districtCity`, `postalCode`, `landmark`, `isDefault`) | `{status, data:alamat terbaru}` | Ya / pemilik alamat | — |
| DELETE | `/api/v1/addresses/:id` | ID alamat pada path | `{status, message}` | Ya / pemilik alamat | — |

### Notifikasi

| Method | URL | Request | Bentuk respons sukses | Login / role | Penanda |
|---|---|---|---|---|---|
| GET | `/api/v1/notifications` | — | `{status, data:{items:[{id,orderId,title,body,read,createdAt}],unread}}` | Ya / Customer atau admin; data akun sendiri | **STATUS PESANAN** |
| POST | `/api/v1/notifications/read-all` | — | `{status, message}` | Ya / Customer atau admin | — |
| POST | `/api/v1/notifications/:id/read` | ID notifikasi pada path | `{status, message}` | Ya / pemilik notifikasi | — |

## Aturan upload bukti pembayaran

- Unggah ke `POST /api/v1/orders/:id/payment-proof` sebagai `multipart/form-data`, bukan JSON.
- Nama field file wajib `proof`; hanya satu file per permintaan. Tipe yang diterima: JPEG, PNG, atau PDF; tipe diperiksa dari signature isi file, bukan hanya ekstensi atau header MIME.
- Batas middleware endpoint adalah **5 MiB**. Wajib sertakan `senderName` (2–80 karakter) dan `transferDate` dengan format `YYYY-MM-DD`.
- Unggahan harus memakai access-token pemilik pesanan. Bukti bayar disimpan di database; pengambilan file memakai endpoint terautentikasi `GET /api/v1/orders/:id/payment-proof`. Endpoint publik `/files/:id` tidak melayani bukti pembayaran.
- Di Vercel, batas keseluruhan body request adalah **4,5 MB**. Karena itu batas praktis deployment lebih rendah dari batas middleware; kompres foto dan targetkan ukuran di bawah 4 MB.
- Bukti yang diunggah menunggu verifikasi admin. Penolakan mengembalikan stok dan alasan penolakan disertakan pada proses admin; unggah ulang dilakukan melalui endpoint bukti bayar sebelum tenggat pembayaran.

## Endpoint di luar prefix versi

Aplikasi juga menyediakan `GET /` (pesan status API) dan `GET /health` ( `{status:"ok"}` ). Keduanya bukan endpoint `/api/v1`.

## Yang belum tersedia sebagai endpoint

- Tidak ada logout, refresh-token, atau pencabutan access-token; access-token hanya diverifikasi sampai kedaluwarsa.
- Tidak ada CRUD FAQ/admin untuk mengelola dataset FAQ, dan tidak ada endpoint mengambil riwayat sesi chat. Chat hanya menyediakan FAQ publik dan pengiriman pesan.
- Tidak ada CRUD ulasan (ubah/hapus) atau endpoint admin pengelolaan akun/customer.
- Tidak ada integrasi payment gateway, callback pembayaran, atau pencocokan mutasi otomatis; pembayaran berupa transfer dan verifikasi bukti dilakukan admin.
- Tidak ada integrasi kurir untuk menghitung ongkir otomatis atau tracking/resi otomatis. Tarif dikutip dari zona yang disetel toko; endpoint kirim admin menerima `courierNote`, bukan nomor resi/tracking.
- Tidak ada endpoint voucher/promo.
- Layanan rekomendasi/chat AI/DS bukan endpoint publik tersendiri; backend memanggil layanan eksternal sebagai perantara dan rekomendasi memiliki fallback berbasis aturan.
