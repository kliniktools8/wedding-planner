# Dokumen Arsitektur Sistem --- Wedding Planner

**Versi 1.1 \| Status: Draft hasil review \| Platform: Web + PWA**

> Dokumen ini adalah arsitektur target yang disederhanakan agar dapat
> dibangun bertahap oleh developer pemula menggunakan Antigravity IDE
> dan layanan free tier. Nama penyedia layanan dan kuota gratis tidak
> dianggap sebagai jaminan; periksa batas, kebijakan, dan harga terbaru
> sebelum deployment.

## 1. Tujuan dan prinsip desain

### 1.1 Visi produk

Wedding Planner adalah aplikasi web untuk membantu calon pengantin
mengelola persiapan pernikahan dalam satu ruang kerja: profil acara,
anggaran, checklist, tamu, undangan digital, vendor, dokumen, jadwal,
kolaborasi pasangan, dan bantuan AI.

### 1.2 Prinsip arsitektur

1.  **Modular monolith terlebih dahulu.** Satu aplikasi backend dan satu
    database dengan modul/domain yang terpisah. Microservices tidak
    digunakan pada MVP.
2.  **Bangun MVP sebelum platform lengkap.** Fitur marketplace penuh,
    pembayaran online, real-time, dan AI tingkat lanjut ditunda sampai
    kebutuhan inti tervalidasi.
3.  **Web-first, PWA bertahap.** Aplikasi responsif lebih dahulu;
    kemampuan instalasi PWA menyusul. Offline pada versi awal bersifat
    terbatas dan tidak menjanjikan sinkronisasi semua data.
4.  **Tenant isolation wajib sejak awal.** Seluruh data privat milik
    Wedding Space harus dibatasi berdasarkan keanggotaan pengguna dan
    `wedding_id`.
5.  **Security and privacy by design.** Simpan data sesedikit mungkin,
    lindungi dokumen privat, jangan kirim data identitas sensitif ke
    layanan AI.
6.  **Vendor-neutral dan hemat biaya.** Gunakan antarmuka standar agar
    layanan dapat diganti. Free tier dapat berubah dan mungkin memiliki
    batas pemakaian, jeda layanan, atau biaya saat kuota terlampaui.
7.  **Sederhana untuk dipelihara.** Hindari event bus, WebSocket,
    antrean pekerjaan, dan infrastruktur tambahan sebelum benar-benar
    dibutuhkan.

## 2. Ruang lingkup produk dan tahapan

### 2.1 MVP --- prioritas implementasi

MVP harus membuktikan bahwa pasangan dapat membuat Wedding Space dan
mengelola persiapan dasar.

-   Registrasi, login, logout, dan pemulihan akses.
-   Membuat dan mengatur satu Wedding Space.
-   Mengundang pasangan sebagai kolaborator.
-   Checklist persiapan: tambah, ubah, tandai selesai, tenggat, dan
    penanggung jawab.
-   Anggaran sederhana: kategori, estimasi, pengeluaran aktual, dan
    ringkasan.
-   Manajemen tamu sederhana: tambah/edit, kategori, jumlah undangan,
    dan status RSVP.
-   Dashboard ringkas yang mengambil data dari modul inti.
-   Hak akses dan isolasi data antarruang pernikahan.

### 2.2 Tahap setelah MVP

-   Undangan digital publik dan formulir RSVP.
-   Vendor directory dan shortlist/favorit.
-   Timeline/rundown hari-H.
-   Dokumen privat dan inspirasi/moodboard.
-   Pengingat email atau push notification.
-   AI Wedding Assistant dengan konteks yang sudah disanitasi.
-   Laporan dan ekspor data.

### 2.3 Fitur yang ditunda

-   Payment gateway, escrow, dan pemrosesan dana vendor.
-   Marketplace dua sisi dengan onboarding vendor, ulasan, moderasi, dan
    transaksi.
-   Sinkronisasi offline dua arah yang kompleks.
-   WebSocket/realtime lintas perangkat.
-   Microservices dan infrastruktur orkestrasi.

**Catatan:** Modul dapat direncanakan dalam arsitektur, tetapi tidak
harus seluruhnya dibuat pada sprint pertama.

## 3. Gambaran arsitektur tingkat tinggi

``` mermaid
flowchart TD
    U[Browser / PWA] -->|HTTPS JSON API| APP[Backend Modular Monolith]
    APP --> AUTH[Authentication & Authorization]
    AUTH --> MOD[Domain Modules]
    MOD --> DB[(PostgreSQL)]
    MOD --> STORAGE[Private / Public Object Storage]
    MOD --> EXT[External Services]
    EXT --> AI[AI Provider]
    EXT --> MSG[Email / Push Provider]
```

### 3.1 Lapisan sistem

-   **Client:** aplikasi web responsif dan PWA; menangani tampilan,
    validasi dasar, serta state antarmuka.
-   **Backend:** satu aplikasi modular monolith yang menangani
    autentikasi, otorisasi, validasi, aturan bisnis, dan akses data.
-   **Database:** PostgreSQL sebagai sumber data utama.
-   **File storage:** object storage untuk file; database hanya
    menyimpan metadata dan object key.
-   **External services:** layanan AI, email, push notification, dan
    integrasi lain yang ditambahkan sesuai kebutuhan.

### 3.2 Aturan komunikasi

-   Client hanya mengakses data melalui API atau mekanisme resmi backend
    yang dipilih saat tech-stack ditetapkan.
-   Client tidak boleh memiliki kredensial database admin, service-role
    key, atau secret provider.
-   Modul berkomunikasi melalui service/interface internal. Hindari
    akses langsung ke tabel milik modul lain.
-   Untuk MVP, gunakan pemanggilan service langsung dan transaksi
    database. Event/outbox baru ditambahkan ketika ada kebutuhan
    pekerjaan asinkron yang nyata.

## 4. Modul domain

  -------------------------------------------------------------------------
  No.               Modul             Tanggung jawab      Prioritas
  ----------------- ----------------- ------------------- -----------------
  1                 Authentication &  Akun, sesi, profil, MVP
                    User              pemulihan akses     

  2                 Wedding Space &   Ruang pernikahan,   MVP
                    Collaboration     anggota, undangan   
                                      kolaborator, role   

  3                 Dashboard         Ringkasan progres,  MVP
                                      budget, checklist,  
                                      tamu                

  4                 Wedding Checklist Tugas, tenggat,     MVP
                                      status, assignee    

  5                 Wedding Budget    Kategori, estimasi, MVP
                                      aktual, selisih     

  6                 Guest Management  Daftar tamu dan     MVP
                                      status RSVP         

  7                 Digital           Halaman undangan    Tahap 2
                    Invitation        publik dan RSVP     

  8                 Vendor Directory  Katalog, detail,    Tahap 2
                                      favorit/shortlist   

  9                 Wedding Timeline  Rundown acara dan   Tahap 2
                                      PIC                 

  10                Document          Metadata dan akses  Tahap 2
                    Management        file privat         

  11                Inspiration       Moodboard dan       Tahap 2
                                      referensi visual    

  12                Notifications     Pengingat dan       Tahap 2
                                      notifikasi          

  13                AI Assistant &    Bantuan AI,         Tahap 3
                    Reports           analitik, ekspor    
  -------------------------------------------------------------------------

**Batas modul:** setiap modul memiliki tanggung jawab dan service
sendiri. Modul lain meminta data melalui service/interface yang
disediakan, bukan mengubah tabel modul lain secara langsung. Dashboard
boleh menggunakan query agregasi terkontrol untuk membaca ringkasan
lintas modul.

## 5. Model akun, Wedding Space, dan otorisasi

### 5.1 Entitas inti

-   **User:** akun individual.
-   **Wedding Space:** ruang kerja untuk satu acara pernikahan.
-   **Wedding Member:** hubungan user dengan Wedding Space beserta role
    dan status keanggotaan.
-   **Guest:** orang yang diundang ke acara; bukan akun aplikasi dan
    bukan role kolaborator.

Satu user dapat menjadi anggota beberapa Wedding Space. Satu Wedding
Space dapat memiliki beberapa anggota.

### 5.2 Role awal

  -----------------------------------------------------------------------
  Role                                Hak akses
  ----------------------------------- -----------------------------------
  OWNER                               Kontrol penuh atas Wedding Space
                                      dan anggota

  PARTNER                             Mengelola data operasional Wedding
                                      Space; tidak dapat menghapus ruang
                                      atau mengganti owner

  PLANNER                             Akses terbatas sesuai izin; tidak
                                      otomatis dapat melihat data
                                      keuangan atau dokumen privat

  VIEWER                              Hanya membaca data yang diizinkan
  -----------------------------------------------------------------------

Tamu undangan publik tidak dimasukkan ke tabel anggota. Tamu hanya dapat
mengakses halaman undangan publik dan endpoint RSVP yang memang dibuka
untuk publik.

### 5.3 Aturan tenant isolation

1.  Setiap tabel yang menyimpan data milik Wedding Space harus memiliki
    `wedding_id` atau relasi yang dapat membuktikan kepemilikannya.
2.  Backend memverifikasi sesi, keanggotaan aktif, dan izin role pada
    setiap operasi privat.
3.  Semua query privat harus dibatasi dengan `wedding_id` yang sudah
    diverifikasi di server; jangan mempercayai `wedding_id` dari client
    begitu saja.
4.  Gunakan foreign key dan constraint database untuk menjaga
    konsistensi relasi.
5.  Jika platform database mendukung Row Level Security (RLS), aktifkan
    sebagai lapisan pertahanan tambahan. Jangan menganggap RLS
    menggantikan validasi backend.
6.  Uji akses silang: user dari Wedding Space A tidak boleh membaca,
    mengubah, atau menghapus data Wedding Space B.

### 5.4 Skema konseptual awal

``` mermaid
erDiagram
    USER ||--o{ WEDDING_MEMBER : joins
    WEDDING_SPACE ||--o{ WEDDING_MEMBER : has
    WEDDING_SPACE ||--o{ CHECKLIST_ITEM : has
    WEDDING_SPACE ||--o{ BUDGET_ITEM : has
    WEDDING_SPACE ||--o{ GUEST : invites
    WEDDING_SPACE ||--o{ TIMELINE_EVENT : plans
    WEDDING_SPACE ||--o{ DOCUMENT : stores

    USER {
      uuid id PK
      string email
      string full_name
      timestamp created_at
    }
    WEDDING_SPACE {
      uuid id PK
      uuid owner_user_id FK
      string wedding_title
      date wedding_date
      timestamp created_at
    }
    WEDDING_MEMBER {
      uuid id PK
      uuid wedding_id FK
      uuid user_id FK
      string role
      string status
      timestamp created_at
    }
    CHECKLIST_ITEM {
      uuid id PK
      uuid wedding_id FK
      string title
      string status
      date due_date
    }
    BUDGET_ITEM {
      uuid id PK
      uuid wedding_id FK
      string category
      bigint estimated_amount
      bigint actual_amount
    }
    GUEST {
      uuid id PK
      uuid wedding_id FK
      string display_name
      string group_name
      string rsvp_status
    }
```

Ini ERD konseptual, bukan skema final. Tipe data, indeks, constraint
unik, penghapusan data, dan tabel tambahan ditentukan pada tahap
Database Design. Untuk uang, tetapkan satu mata uang per Wedding Space
pada MVP dan gunakan tipe numerik integer dalam satuan terkecil yang
disepakati; jangan memakai floating point.

## 6. Autentikasi, sesi, dan keamanan

### 6.1 Autentikasi

-   Gunakan penyedia autentikasi tepercaya atau implementasi framework
    yang teruji; jangan membuat algoritma autentikasi sendiri.
-   Jika menggunakan token, access token berumur pendek dan
    refresh/session token disimpan dengan aman. Untuk aplikasi browser,
    utamakan cookie `HttpOnly`, `Secure`, dan `SameSite` sesuai
    kebutuhan arsitektur.
-   Terapkan proteksi CSRF bila autentikasi menggunakan cookie, serta
    rotasi dan pencabutan sesi.
-   Jangan menyimpan token rahasia di `localStorage`.
-   Social login dapat ditambahkan setelah alur login dasar stabil.

### 6.2 Otorisasi

Setiap request privat melewati pemeriksaan: 1. Identitas/sesi valid. 2.
Wedding Space ditemukan dan aktif. 3. User merupakan anggota aktif. 4.
Role memiliki izin untuk aksi dan resource tersebut. 5. Resource memang
berada dalam Wedding Space yang sama.

### 6.3 Perlindungan aplikasi

-   HTTPS untuk seluruh lingkungan produksi.
-   Validasi input di server menggunakan schema validation.
-   Gunakan query terparameterisasi/ORM untuk mengurangi risiko SQL
    injection.
-   Escape/sanitasi konten yang ditampilkan untuk mencegah XSS.
-   Batasi request login, RSVP publik, upload, dan penggunaan AI.
-   Simpan secret di environment variables/secret manager; jangan commit
    `.env`.
-   Catat aktivitas keamanan penting tanpa memasukkan password, token,
    atau data sensitif ke log.
-   Terapkan kebijakan retensi dan penghapusan data pengguna.

## 7. File, dokumen, dan media

### 7.1 Prinsip penyimpanan

-   Database menyimpan metadata: `id`, `wedding_id`, uploader, nama
    tampilan, MIME type, ukuran, object key, klasifikasi, dan waktu
    unggah.
-   File biner disimpan di object storage.
-   Bucket/container publik hanya untuk aset yang memang boleh diakses
    siapa pun.
-   Dokumen milik pengguna disimpan privat dan tidak memiliki URL publik
    permanen.

### 7.2 Alur upload privat

1.  Client meminta izin upload ke backend.
2.  Backend memverifikasi sesi, keanggotaan, ukuran, dan jenis file.
3.  Backend membuat signed upload URL berumur pendek.
4.  Client mengunggah file ke storage.
5.  Backend memverifikasi/menyelesaikan metadata upload.
6.  Saat download, backend memeriksa izin dan menerbitkan signed URL
    sementara.

Batasi ukuran dan MIME type; jangan hanya mempercayai ekstensi file.
Pertimbangkan pemindaian malware bila aplikasi mulai menerima file dari
publik.

### 7.3 Data sangat sensitif

Hindari meminta atau menyimpan KTP dan dokumen identitas jika tidak
benar-benar diperlukan untuk fungsi produk. Jika kelak wajib, lakukan
penilaian risiko, pembatasan akses yang ketat, retensi minimum, dan
perlindungan tambahan sebelum fitur dirilis.

## 8. PWA dan strategi offline

### 8.1 Tahap awal

-   Buat aplikasi responsif dan web app manifest.
-   Service worker meng-cache aset statis agar shell aplikasi dapat
    dibuka kembali.
-   Data privat hanya di-cache setelah keputusan keamanan dan kebutuhan
    produk ditetapkan.
-   Jangan menyimpan dokumen sensitif, token, atau data pribadi tamu ke
    cache publik.

### 8.2 Offline

Pada MVP, offline dapat dibatasi pada tampilan shell aplikasi atau data
non-sensitif yang sebelumnya dimuat. Operasi tulis memerlukan koneksi
internet. Antrean perubahan offline dan conflict resolution ditunda
sampai ada desain sinkronisasi yang jelas.

Dukungan installability dan push notification berbeda antar-browser/OS.
Uji secara nyata di browser dan perangkat target; jangan menjanjikan
perilaku identik di semua perangkat.

## 9. Alur penting sistem

### 9.1 Alur RSVP (ketika undangan digital dirilis)

``` mermaid
sequenceDiagram
    actor Guest as Tamu
    participant Page as Public Invitation
    participant API as Backend
    participant DB as PostgreSQL
    Guest->>Page: Membuka link undangan
    Page->>API: Meminta data publik dengan slug
    API->>DB: Mengambil data undangan yang dipublikasikan
    DB-->>API: Data publik
    API-->>Page: Detail undangan
    Guest->>Page: Mengirim RSVP
    Page->>API: POST RSVP
    API->>API: Validasi input, token/link, rate limit
    API->>DB: Simpan RSVP secara terkontrol
    DB-->>API: Hasil transaksi
    API-->>Page: Konfirmasi
```

Endpoint publik hanya mengembalikan field yang memang ditujukan untuk
publik. Terapkan rate limit, validasi jumlah tamu, pencegahan spam, dan
aturan perubahan RSVP. Jangan membuka daftar tamu atau data privat
melalui slug.

### 9.2 Alur AI (ketika AI dirilis)

``` mermaid
sequenceDiagram
    actor Couple as Pengguna
    participant API as Backend
    participant AIM as AI Module
    participant DB as PostgreSQL
    participant LLM as AI Provider
    Couple->>API: Mengirim pertanyaan
    API->>API: Verifikasi sesi, membership, rate limit
    API->>AIM: Meneruskan permintaan
    AIM->>DB: Mengambil konteks minimum yang diizinkan
    AIM->>AIM: Menghapus/minimalkan data pribadi
    AIM->>LLM: Prompt dan konteks tersanitasi
    LLM-->>AIM: Jawaban
    AIM->>DB: Simpan histori sesuai kebijakan retensi
    AIM-->>API: Jawaban terstruktur
    API-->>Couple: Menampilkan jawaban
```

Kunci API AI hanya berada di server. Beri tahu pengguna ketika data
dikirim ke provider AI. Jangan mengirim KTP, nomor telepon, alamat
lengkap, atau dokumen privat. Perlakukan konten pengguna dan hasil AI
sebagai input tidak tepercaya; AI tidak boleh menjalankan aksi sensitif
tanpa validasi dan konfirmasi aplikasi.

## 10. API dan integrasi

-   Gunakan REST API berbasis JSON dengan prefix versi, misalnya
    `/api/v1`.
-   Standarkan format error, validasi, pagination, dan timestamp.
-   Dokumentasikan endpoint menggunakan OpenAPI setelah model data inti
    stabil.
-   Otorisasi dilakukan server-side untuk setiap resource, bukan hanya
    menyembunyikan tombol di frontend.
-   Webhook eksternal harus memverifikasi signature, timestamp, dan
    idempotency sebelum memproses event.
-   Jangan menambahkan WebSocket, payment gateway, atau WhatsApp gateway
    pada MVP kecuali kebutuhan dan biaya sudah jelas.

## 11. Backup, pemulihan, dan operasional

-   Pilih database yang menyediakan mekanisme backup yang sesuai dengan
    kemampuan dan paket yang dipakai.
-   Jangan menganggap backup otomatis tersedia pada free tier;
    verifikasi retensi, PITR, batas, dan biaya.
-   Buat prosedur ekspor data Wedding Space.
-   Uji pemulihan backup secara berkala; backup yang belum pernah diuji
    restore belum dapat dianggap andal.
-   Tentukan retensi file, penghapusan akun, dan penghapusan Wedding
    Space.
-   Siapkan logging error dan pemantauan dasar tanpa merekam data
    pribadi yang tidak diperlukan.

## 12. Strategi infrastruktur hemat biaya

Komponen yang dibutuhkan: \| Komponen \| Kebutuhan \| Catatan pemilihan
\| \|---\|---\|---\| \| Frontend hosting \| Hosting web statis/SPA
dengan HTTPS \| Periksa bandwidth, build limit, custom domain, dan
aturan penggunaan \| \| Backend \| Runtime untuk API atau backend
platform terkelola \| Periksa sleep/cold start, batas eksekusi, dan
kuota \| \| Database \| PostgreSQL terkelola \| Periksa ukuran, backup,
koneksi, dan kebijakan pause \| \| File storage \| Object storage
privat/publik \| Periksa kuota, egress, signed URL, dan biaya operasi \|
\| AI \| API provider opsional \| Mulai tanpa AI atau dengan kuota
kecil; pasang batas pemakaian \| \| Email/push \| Provider notifikasi
opsional \| Tambahkan setelah alur inti berjalan \|

Contoh penyedia dapat dievaluasi saat pemilihan tech stack. Tidak ada
komitmen bahwa semua layanan akan gratis selamanya. Tetapkan batas
biaya, alert kuota, dan opsi mematikan fitur eksternal yang berbayar.

## 13. Struktur kode yang disarankan

Struktur final menyesuaikan framework yang dipilih, tetapi prinsip
pemisahan domain dapat mengikuti pola berikut:

``` text
wedding-planner/
  docs/
    architecture.md
    database-erd.md
    api-specification.md
  src/
    modules/
      auth/
      wedding-space/
      checklist/
      budget/
      guests/
      dashboard/
    shared/
      database/
      security/
      validation/
      storage/
    app/
  tests/
    unit/
    integration/
    e2e/
  .env.example
  README.md
```

Jangan membuat semua folder dan modul sekaligus. Buat hanya yang
diperlukan oleh sprint aktif. File `.env` asli tidak boleh dimasukkan ke
Git.

## 14. Pengujian minimum sebelum rilis

-   User yang belum login tidak dapat mengakses endpoint privat.
-   User A tidak dapat membaca/mengubah data Wedding Space milik User B.
-   Role VIEWER tidak dapat melakukan operasi tulis.
-   Partner tidak dapat menghapus Wedding Space atau mengganti owner.
-   Validasi angka anggaran menolak nilai tidak valid dan mencegah
    overflow.
-   RSVP publik tidak dapat membaca data privat dan dibatasi dari spam.
-   File privat tidak dapat diunduh tanpa izin.
-   Secret tidak muncul di source code, log, atau bundle frontend.
-   Alur utama diuji pada desktop dan browser mobile.

## 15. Roadmap implementasi

  -----------------------------------------------------------------------
  Tahap                               Hasil yang harus selesai
  ----------------------------------- -----------------------------------
  1\. Review arsitektur               Dokumen arsitektur disepakati dan
                                      batas MVP jelas

  2\. Tech stack                      Framework, database, hosting, dan
                                      layanan dipilih berdasarkan biaya
                                      serta kemampuan

  3\. Database & ERD                  Tabel inti, relasi, constraint, dan
                                      aturan tenant disusun

  4\. API specification               Endpoint MVP, payload, error, dan
                                      otorisasi didokumentasikan

  5\. Project setup                   Repository, environment, linting,
                                      dan aplikasi dasar berjalan

  6\. Sprint 1                        Auth, Wedding Space, membership,
                                      dan tenant isolation

  7\. Sprint 2                        Checklist dan dashboard dasar

  8\. Sprint 3                        Budget dan Guest Management

  9\. MVP validation                  Pengujian, perbaikan bug, uji
                                      pengguna, dan deployment awal

  10\. Tahap lanjutan                 Undangan, vendor, dokumen, PWA
                                      lanjutan, AI, dan laporan
  -----------------------------------------------------------------------

## 16. Keputusan yang masih harus ditetapkan

Hal berikut belum diputuskan oleh dokumen arsitektur dan harus dibahas
pada tahap berikutnya: 1. Framework frontend dan backend. 2. Apakah
backend memakai API terpisah atau platform backend terkelola. 3.
Penyedia autentikasi dan strategi session. 4. Penyedia PostgreSQL dan
object storage. 5. Desain skema database rinci dan kebijakan RLS. 6.
Mata uang, format nominal, dan zona waktu aplikasi. 7. Apakah MVP
mendukung satu atau beberapa Wedding Space per akun. 8. Kebijakan
retensi, ekspor, dan penghapusan data.

**Kriteria selesai Step 1:** ruang lingkup MVP, batas modul, model
Wedding Space, aturan tenant isolation, dan prinsip keamanan disepakati.
Detail framework, tabel final, serta endpoint tidak perlu dipaksakan
selesai di dokumen ini; itu merupakan keluaran Step 2--4.
