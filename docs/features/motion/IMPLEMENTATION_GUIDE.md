# Implementation Guide — Wedding Planner Animation & Motion System

- **Versi:** 1.1
- **Tanggal revisi:** 9 Desember 2026
- **Dokumen utama:** `AGENTS.md`
- **Dokumen status proyek:** `docs/PROJECT_STATUS.md`
- **Dokumen terkait:**
  - `docs/features/motion/PRD.md`
  - `docs/features/motion/AUDIT_CHECKLIST.md`
- **Fungsi:** Panduan implementasi dan prompt kerja Antigravity.

## 1. Tujuan

Dokumen ini berisi instruksi implementasi sistem animasi dan motion Wedding Planner melalui Antigravity.

Gunakan dokumen ini bersama:

- `AGENTS.md` sebagai aturan utama seluruh pekerjaan.
- `docs/PROJECT_STATUS.md` sebagai acuan status aktual proyek, progres stage, known issues, hasil pemeriksaan, dan approval yang tercatat.
- `docs/features/motion/PRD.md` sebagai acuan persyaratan dan scope Motion.
- `docs/features/motion/AUDIT_CHECKLIST.md` sebagai acuan audit dan approval.

Jika terdapat konflik instruksi, `AGENTS.md` selalu menjadi aturan tertinggi.

`PROJECT_STATUS.md` digunakan untuk mengetahui status aktual proyek, bukan untuk mengesampingkan aturan dalam `AGENTS.md`.

## 2. Alur Wajib

**Persetujuan scope → pemeriksaan dokumentasi dan source → implementasi → Quality Control → laporan → audit → revisi jika diperlukan → approval stage.**

Ketentuan:

- Kerjakan hanya satu stage aktif.
- Jangan memulai stage tanpa persetujuan eksplisit.
- Periksa status dan approval stage sebelumnya melalui `docs/PROJECT_STATUS.md`.
- Jika approval belum tercatat atau terdapat ketidaksesuaian antara status dan bukti aktual, berhenti dan laporkan.
- Jangan memperluas scope pekerjaan.
- Implementasi selesai tidak otomatis berarti stage Approved.
- Setelah menyerahkan laporan, berhenti dan tunggu audit serta keputusan user.
- Jangan melanjutkan stage berikutnya secara otomatis.

## 3. Instruksi Umum untuk Semua Stage

### Sebelum Implementasi

1. Baca `AGENTS.md`.
2. Periksa `docs/PROJECT_STATUS.md` untuk mengetahui stage aktif, approval sebelumnya, known issues, dan hasil pemeriksaan terakhir.
3. Baca bagian PRD dan Audit Checklist yang relevan dengan stage aktif.
4. Periksa source code, `package.json`, dan komponen terkait.
5. Identifikasi MotionPrimitives, motion tokens, modal, dan pola animasi yang sudah tersedia.
6. Catat kondisi awal dan masalah yang sudah ada.
7. Jika ditemukan konflik antara dokumentasi dan implementasi aktual, berhenti dan laporkan.

Hindari full repository scan dan pembacaan ulang seluruh dokumentasi jika tidak diperlukan.

### Selama Implementasi

- Batasi perubahan pada scope stage aktif.
- Reuse komponen dan tokens yang tersedia.
- Jangan redesign tanpa persetujuan.
- Jangan mengubah business logic, penyimpanan, database, autentikasi, atau perhitungan.
- Jangan menambah dependency tanpa persetujuan.
- Hindari refactor besar.
- Gunakan stable ID sebagai key untuk daftar dinamis.
- Hormati `prefers-reduced-motion`.
- Jaga SSR/hydration safety dan aksesibilitas.
- Jangan mengubah file di luar scope.

### Setelah Implementasi

1. Jalankan pemeriksaan QC yang relevan sesuai `AGENTS.md`.
2. Lakukan pengujian manual yang relevan.
3. Periksa `git diff`.
4. Pastikan seluruh perubahan sesuai scope.
5. Laporkan file yang berubah dan hasil pemeriksaan aktual.
6. Berhenti dan tunggu audit serta approval.

### Standar Quality Control

Gunakan perintah dari `AGENTS.md`:

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

Pelaksanaan menyesuaikan kebutuhan pekerjaan dan script yang tersedia di `package.json`.

Jangan mengulang pemeriksaan yang sudah berhasil jika tidak ada perubahan source setelah pemeriksaan tersebut.

Jangan mengklaim pemeriksaan berhasil jika belum dijalankan.

## 4. Prompt Motion Stage 3B — Anggaran & Seserahan

```text
# MOTION STAGE 3B — ANGGARAN & SESERAHAN

Baca terlebih dahulu:
- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/features/motion/PRD.md
- docs/features/motion/IMPLEMENTATION_GUIDE.md
- docs/features/motion/AUDIT_CHECKLIST.md

Lanjutkan hanya setelah Motion Stage 3A mendapat approval eksplisit.

Periksa docs/PROJECT_STATUS.md untuk memastikan approval tersebut tercatat.
Jika approval belum tercatat atau status tidak sesuai dengan bukti aktual, berhenti dan laporkan. Jangan mengasumsikan stage sebelumnya sudah disetujui.

Lanjutkan pengembangan animasi Wedding Planner pada halaman Anggaran dan Seserahan.

Sebelum implementasi:
1. Periksa struktur komponen kedua halaman.
2. Periksa MotionPrimitives, motion tokens, modal, dan pola Stage 3A yang sudah ada.
3. Verifikasi implementasi aktual; jangan mengasumsikan nama file atau komponen.
4. Jika ada masalah fondasi yang dapat memengaruhi pekerjaan, laporkan sebelum mengubah kode.

ANGGARAN:
- Kartu target anggaran, dana terkumpul, dan kekurangan dana.
- Progress bar.
- Perubahan nominal secara halus jika sesuai.
- Daftar kategori dan item anggaran.
- Tambah, edit, hapus, modal, dan konfirmasi.
- Empty state jika tersedia.

SESERAHAN:
- Daftar dan kartu/item seserahan.
- Tambah, edit, dan hapus item.
- Perubahan status checklist.
- Modal, konfirmasi, dan empty state jika tersedia.

STANDAR:
- Reuse MotionPrimitives dan motion tokens.
- Gunakan AnimatePresence jika diperlukan untuk mount/unmount.
- Gunakan stable key berbasis ID.
- Pertahankan perilaku Escape, backdrop, fokus, dan body scroll.
- Hormati prefers-reduced-motion.
- Hindari hydration mismatch dan animasi berlebihan.

BATASAN:
- Jangan mengubah desain visual yang sudah disetujui.
- Jangan mengubah perhitungan anggaran atau business logic.
- Jangan mengubah penyimpanan data.
- Jangan mengubah halaman lain.
- Jangan melakukan refactor besar atau membuat fitur baru.

PENGUJIAN:
- Jalankan pnpm exec tsc --noEmit
- Jalankan pnpm lint
- Jalankan pnpm build
- Uji tambah, edit, hapus, checklist, modal, backdrop, Escape, scroll, dan responsive behavior.
- Laporkan hanya pengujian yang benar-benar dilakukan.

KETENTUAN WAJIB:
- Patuhi AGENTS.md sebagai aturan tertinggi.
- Kerjakan hanya scope stage aktif.
- Jangan mengubah dokumentasi tanpa persetujuan.
- Periksa git diff sebelum membuat laporan.
- Pisahkan masalah yang sudah ada dari regresi baru.
- Laporkan hasil pemeriksaan dan pengujian secara aktual.
- Jangan mengklaim pengujian yang belum dilakukan.
- Jangan memulai stage berikutnya tanpa approval eksplisit.
- Setelah laporan diserahkan, berhenti dan tunggu audit serta keputusan user.

LAPORAN:
Gunakan Format Laporan yang Wajib Dipakai pada bagian 9.
Tambahkan penjelasan animasi per halaman dan komponen/tokens yang digunakan jika relevan.

Jangan implementasikan Motion Stage 3C atau tahap lain.
Berhenti dan tunggu audit serta approval.
```

## 5. Prompt Motion Stage 3C — Vendor & Tamu

```text
# MOTION STAGE 3C — VENDOR & TAMU

Baca terlebih dahulu:
- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/features/motion/PRD.md
- docs/features/motion/IMPLEMENTATION_GUIDE.md
- docs/features/motion/AUDIT_CHECKLIST.md

Gunakan hanya bagian dokumentasi yang relevan dengan pekerjaan.
AGENTS.md merupakan aturan tertinggi.

Lanjutkan hanya setelah Motion Stage 3B mendapat approval eksplisit.

Periksa docs/PROJECT_STATUS.md untuk memastikan approval tersebut tercatat.
Jika approval belum tercatat atau status tidak sesuai dengan bukti aktual, berhenti dan laporkan. Jangan mengasumsikan stage sebelumnya sudah disetujui.

VENDOR:
- Daftar dan kartu vendor.
- Tambah, edit, hapus, dan perubahan status.
- Detail vendor dan form.
- Dropdown dan empty state jika tersedia.

TAMU:
- Daftar tamu.
- Tambah, edit, hapus, dan detail.
- Perubahan status RSVP.
- Pencarian dan filter.
- Modal, form, dan empty state jika tersedia.

STANDAR:
- Reuse MotionPrimitives dan tokens.
- Gunakan AnimatePresence secara tepat.
- Gunakan stable key berbasis ID.
- Jangan mengganggu pencarian, filter, dan RSVP.
- Hindari layout shift berlebihan.
- Hormati prefers-reduced-motion dan aksesibilitas.

BATASAN:
- Jangan redesign.
- Jangan mengubah business logic, RSVP, atau penyimpanan.
- Jangan mengubah halaman lain.
- Jangan menambah fitur atau dependency.
- Jangan melakukan refactor besar.

PENGUJIAN:
- pnpm exec tsc --noEmit
- pnpm lint
- pnpm build
- Uji CRUD vendor dan tamu, status, RSVP, pencarian, filter, modal, Escape, backdrop, dan scroll.

KETENTUAN WAJIB:
- Patuhi AGENTS.md sebagai aturan tertinggi.
- Kerjakan hanya scope stage aktif.
- Jangan mengubah dokumentasi tanpa persetujuan.
- Periksa git diff sebelum membuat laporan.
- Pisahkan masalah yang sudah ada dari regresi baru.
- Laporkan hasil pemeriksaan dan pengujian secara aktual.
- Jangan mengklaim pengujian yang belum dilakukan.
- Jangan memulai stage berikutnya tanpa approval eksplisit.
- Setelah laporan diserahkan, berhenti dan tunggu audit serta keputusan user.

LAPORAN:
Gunakan Format Laporan yang Wajib Dipakai pada bagian 9.
Tambahkan penjelasan animasi dan komponen yang digunakan jika relevan.

Berhenti setelah Motion Stage 3C.
Tunggu audit dan approval.
```

## 6. Prompt Motion Stage 3D — Pengaturan

```text
# MOTION STAGE 3D — PENGATURAN

Baca terlebih dahulu:
- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/features/motion/PRD.md
- docs/features/motion/IMPLEMENTATION_GUIDE.md
- docs/features/motion/AUDIT_CHECKLIST.md

Gunakan hanya bagian dokumentasi yang relevan dengan pekerjaan.
AGENTS.md merupakan aturan tertinggi.

Lanjutkan hanya setelah Motion Stage 3C mendapat approval eksplisit.

Periksa docs/PROJECT_STATUS.md untuk memastikan approval tersebut tercatat.
Jika approval belum tercatat atau status tidak sesuai dengan bukti aktual, berhenti dan laporkan. Jangan mengasumsikan stage sebelumnya sudah disetujui.

Periksa fitur pengaturan yang benar-benar tersedia. Jangan membuat fitur baru.

Jika tersedia, evaluasi:
- Pengaturan akun dan profil.
- Preferensi aplikasi.
- Pengaturan tampilan.
- Toggle dan switch.
- Dropdown.
- Form dan validasi.
- Tombol simpan.
- Modal konfirmasi.
- Navigasi antarbagian.

Tambahkan animasi yang sederhana dan konsisten untuk section, transisi, toggle, dropdown, form feedback, dan modal yang memang ada.

STANDAR:
- Reuse MotionPrimitives dan tokens.
- Hormati prefers-reduced-motion.
- Jaga keyboard accessibility.
- Hindari hydration mismatch.
- Jangan mengganggu proses penyimpanan.

BATASAN:
- Jangan mengubah autentikasi, business logic, atau penyimpanan.
- Jangan redesign.
- Jangan mengubah halaman lain.
- Jangan menambah fitur/dependency.
- Jangan melakukan refactor besar.

PENGUJIAN:
- pnpm exec tsc --noEmit
- pnpm lint
- pnpm build
- Uji toggle, dropdown, form, penyimpanan, modal, navigasi, keyboard, dan console.

KETENTUAN WAJIB:
- Patuhi AGENTS.md sebagai aturan tertinggi.
- Kerjakan hanya scope stage aktif.
- Jangan mengubah dokumentasi tanpa persetujuan.
- Periksa git diff sebelum membuat laporan.
- Pisahkan masalah yang sudah ada dari regresi baru.
- Laporkan hasil pemeriksaan dan pengujian secara aktual.
- Jangan mengklaim pengujian yang belum dilakukan.
- Jangan memulai stage berikutnya tanpa approval eksplisit.
- Setelah laporan diserahkan, berhenti dan tunggu audit serta keputusan user.

LAPORAN:
Gunakan Format Laporan yang Wajib Dipakai pada bagian 9.
Tambahkan penjelasan animasi dan komponen yang digunakan jika relevan.

Berhenti setelah Motion Stage 3D.
Tunggu audit dan approval.
```

## 7. Prompt Motion Stage 4 — Mobile & PWA

```text
# MOTION STAGE 4 — MOBILE & PWA ANIMATION OPTIMIZATION

Baca terlebih dahulu:
- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/features/motion/PRD.md
- docs/features/motion/IMPLEMENTATION_GUIDE.md
- docs/features/motion/AUDIT_CHECKLIST.md

Gunakan hanya bagian dokumentasi yang relevan dengan pekerjaan.
AGENTS.md merupakan aturan tertinggi.

Lanjutkan hanya setelah seluruh stage prasyarat berikut mendapat approval eksplisit:
- Motion Stage 1 — Design System & Motion Tokens
- Motion Stage 2 — Dashboard
- Motion Stage 3A — Aktivitas & Jadwal
- Motion Stage 3B — Anggaran & Seserahan
- Motion Stage 3C — Vendor & Tamu
- Motion Stage 3D — Pengaturan

Periksa docs/PROJECT_STATUS.md untuk memastikan seluruh approval tersebut tercatat.
Jika ada stage yang belum mendapat approval atau status tidak sesuai dengan bukti aktual, berhenti dan laporkan. Jangan mengasumsikan stage sebelumnya telah disetujui.

Catatan pemisahan: Motion Stage 4 — Mobile & PWA adalah tahap khusus fitur motion dan terpisah dari Theme System Stage 4A — Dark Mode.

Optimalkan animasi seluruh halaman:
- Dashboard
- Aktivitas
- Jadwal
- Anggaran
- Seserahan
- Vendor
- Tamu
- Pengaturan

Gunakan viewport referensi mobile 390 × 844 px dan breakpoint desktop yang digunakan proyek.

Periksa:
- Modal, bottom sheet jika tersedia, dropdown, popover.
- Navigasi, sticky element, dan scroll behavior.
- Daftar, kartu, progress, accordion, dan touch interaction.
- Horizontal overflow, clipping, layout shift, dan target sentuh.
- Performa animasi dan render ulang.

Prioritaskan transform dan opacity jika sesuai. Hindari animasi berat pada daftar panjang. Hormati prefers-reduced-motion.

BATASAN:
- Jangan redesign atau mengubah business logic.
- Jangan mengubah database atau fitur.
- Jangan mengubah manifest, service worker, caching, dan instalasi PWA kecuali temuan dilaporkan dan disetujui.
- Jangan merusak desktop ketika mengoptimalkan mobile.

PENGUJIAN:
- pnpm exec tsc --noEmit
- pnpm lint
- pnpm build
- Uji responsive dan interaksi utama seluruh halaman.
- Nyatakan secara jujur jika perangkat fisik tidak diuji.

KETENTUAN WAJIB:
- Patuhi AGENTS.md sebagai aturan tertinggi.
- Kerjakan hanya scope stage aktif.
- Jangan mengubah dokumentasi tanpa persetujuan.
- Periksa git diff sebelum membuat laporan.
- Pisahkan masalah yang sudah ada dari regresi baru.
- Laporkan hasil pemeriksaan dan pengujian secara aktual.
- Jangan mengklaim pengujian yang belum dilakukan.
- Jangan memulai stage berikutnya tanpa approval eksplisit.
- Setelah laporan diserahkan, berhenti dan tunggu audit serta keputusan user.

LAPORAN:
Gunakan Format Laporan yang Wajib Dipakai pada bagian 9.
Tambahkan penjelasan perbedaan mobile/desktop, temuan responsive, dan performa jika relevan.

Berhenti setelah Motion Stage 4.
Tunggu audit dan approval.
```

## 8. Prompt Motion Final Audit

```text
# MOTION FINAL AUDIT — WEDDING PLANNER ANIMATION

Baca terlebih dahulu:
- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/features/motion/PRD.md
- docs/features/motion/IMPLEMENTATION_GUIDE.md
- docs/features/motion/AUDIT_CHECKLIST.md

Gunakan hanya bagian dokumentasi yang relevan dengan pekerjaan.
AGENTS.md merupakan aturan tertinggi.

Lakukan audit hanya setelah seluruh stage Motion berikut selesai diimplementasikan serta mendapat approval eksplisit:
- Motion Stage 1 — Design System & Motion Tokens
- Motion Stage 2 — Dashboard
- Motion Stage 3A — Aktivitas & Jadwal
- Motion Stage 3B — Anggaran & Seserahan
- Motion Stage 3C — Vendor & Tamu
- Motion Stage 3D — Pengaturan
- Motion Stage 4 — Mobile & PWA

Periksa docs/PROJECT_STATUS.md untuk memastikan seluruh approval tersebut tercatat.
Jika terdapat stage yang belum mendapat approval atau status tidak sesuai dengan bukti aktual, berhenti dan laporkan.

Catatan pemisahan: Theme System Stage 4A — Dark Mode adalah jalur fitur terpisah dan bukan bagian dari prasyarat Motion Final Audit.

Lakukan audit menyeluruh. Tahap ini adalah pemeriksaan, bukan redesign atau penambahan fitur.

AUDIT:
- Dashboard, Aktivitas, Jadwal, Anggaran, Seserahan, Vendor, Tamu, Pengaturan.
- Design System, motion tokens, MotionPrimitives.
- AnimatePresence dan stable keys.
- Hydration mismatch dan rendering.
- Modal lifecycle, backdrop, Escape, fokus, dan scroll locking.
- Keyboard accessibility dan prefers-reduced-motion.
- Layout shift dan performa mobile.
- Responsive dan PWA behavior.

REGRESSION:
Pastikan CRUD, form, pencarian, filter, RSVP, checklist, perhitungan anggaran, penyimpanan, navigasi, dan pengaturan tetap berfungsi.

Jalankan:
- pnpm exec tsc --noEmit
- pnpm lint
- pnpm build

Jangan mengklaim tes manual dilakukan jika belum dilakukan.

KETENTUAN AUDIT:
- Jangan langsung melakukan refactor atau perbaikan.
- Jangan mengubah source code maupun dokumentasi.
- Laporkan temuan terlebih dahulu.
- Pisahkan masalah yang sudah ada sebelumnya dari regresi baru.
- Periksa git diff untuk mengetahui perubahan yang ada.
- Berikan rekomendasi perbaikan berdasarkan prioritas.
- Perbaikan hanya boleh dilakukan setelah mendapat persetujuan eksplisit user.

LAPORAN:
Gunakan Format Laporan yang Wajib Dipakai pada bagian 9.
Tambahkan:
- Kondisi keseluruhan.
- Halaman dan komponen yang diaudit.
- Temuan bug berdasarkan prioritas.
- Temuan performa, accessibility, dan responsive.
- Rekomendasi perbaikan.
- Status kesiapan proyek berdasarkan hasil audit.

Jangan menyatakan proyek final sebelum seluruh temuan kritis dan tinggi diselesaikan dan diverifikasi.

Berhenti setelah laporan audit diserahkan.
Tunggu keputusan user.
```

## 9. Format Laporan yang Wajib Dipakai

Minta Antigravity menyerahkan:

1. Ringkasan pekerjaan.
2. Daftar file yang dimodifikasi.
3. Alasan dan penjelasan perubahan.
4. Komponen MotionPrimitives dan tokens yang digunakan.
5. Hasil TypeScript.
6. Hasil ESLint.
7. Hasil build jika dijalankan.
8. Pengujian manual yang benar-benar dilakukan.
9. Screenshot atau rekaman jika tersedia.
10. Hasil pemeriksaan `git diff`.
11. Masalah yang belum terselesaikan.

Kode lengkap file yang dimodifikasi diberikan apabila diperlukan untuk audit atau diminta secara eksplisit.

Laporan harus ringkas dan sesuai dengan perubahan aktual. Jangan hanya memberikan klaim "sudah selesai" tanpa bukti pemeriksaan.

Format ini merupakan pelengkap khusus pekerjaan Motion. Persyaratan pelaporan minimum dalam `AGENTS.md` tetap wajib dipenuhi.