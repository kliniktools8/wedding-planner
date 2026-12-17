 
 x# Implementation Guide — Wedding Planner Animation & Motion System

- **Versi:** 1.0
- **Tanggal:** 2 Desember 2026
- **Dokumen terkait:** `PRD.md`, `AUDIT_CHECKLIST.md`

## 1. Tujuan

Dokumen ini berisi instruksi kerja untuk Antigravity. Gunakan bersama PRD dan Audit Checklist.

## 2. Alur wajib

**Antigravity implementasi → laporan dan kode → audit → revisi bila perlu → approval → stage berikutnya.**

Jangan mengerjakan beberapa stage sekaligus. Jangan melanjutkan sebelum mendapat persetujuan eksplisit.

## 3. Instruksi umum untuk semua stage

Sebelum mengubah kode:
1. Baca `PRD.md` dan `AUDIT_CHECKLIST.md`.
2. Periksa struktur repository, `package.json`, dan source terkait.
3. Identifikasi MotionPrimitives, motion tokens, modal, dan pola animasi yang sudah ada.
4. Catat kondisi awal dan potensi masalah yang sudah ada.
5. Jika ada konflik antara instruksi dan implementasi aktual, berhenti dan laporkan.

Selama implementasi:
- Batasi perubahan pada scope stage aktif.
- Reuse komponen dan tokens yang ada.
- Jangan redesign.
- Jangan mengubah business logic, penyimpanan, database, autentikasi, atau perhitungan.
- Jangan menambah dependency tanpa persetujuan.
- Jangan melakukan refactor besar.
- Gunakan stable ID sebagai key untuk daftar dinamis.
- Hormati `prefers-reduced-motion`.
- Jaga SSR/hydration safety dan aksesibilitas.

Setelah implementasi:
- Jalankan `pnpm tsc --noEmit`.
- Jalankan `pnpm eslint`.
- Lakukan pengujian manual yang relevan.
- Laporkan hasil aktual; jangan mengarang hasil.
- Serahkan kode lengkap setiap file yang dimodifikasi.
- Berhenti dan tunggu audit.

---

## 4. Prompt Stage 3B — Anggaran & Seserahan

```text
# STAGE 3B — ANGGARAN & SESERAHAN

Baca terlebih dahulu:
- docs/PRD.md
- docs/IMPLEMENTATION_GUIDE.md
- docs/AUDIT_CHECKLIST.md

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
- Jalankan pnpm tsc --noEmit.
- Jalankan pnpm eslint.
- Uji tambah, edit, hapus, checklist, modal, backdrop, Escape, scroll, dan responsive behavior.
- Laporkan hanya pengujian yang benar-benar dilakukan.

LAPORAN:
1. Ringkasan perubahan.
2. Daftar file yang dimodifikasi.
3. Penjelasan animasi per halaman.
4. Komponen/tokens yang digunakan.
5. Hasil TypeScript dan ESLint.
6. Hasil pengujian manual.
7. Potensi bug dan hal yang belum selesai.
8. Kode lengkap seluruh file yang dimodifikasi.

Jangan implementasikan Stage 3C atau tahap lain. Berhenti dan tunggu audit serta approval.
```

## 5. Prompt Stage 3C — Vendor & Tamu

```text
# STAGE 3C — VENDOR & TAMU

Baca docs/PRD.md, docs/IMPLEMENTATION_GUIDE.md, dan docs/AUDIT_CHECKLIST.md.

Lanjutkan hanya setelah Stage 3B mendapat approval.

Periksa source aktual dan reusable motion components sebelum mengubah kode.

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
- pnpm tsc --noEmit
- pnpm eslint
- Uji CRUD vendor dan tamu, status, RSVP, pencarian, filter, modal, Escape, backdrop, dan scroll.

LAPORAN:
Sertakan ringkasan, file berubah, penjelasan animasi, komponen yang digunakan, hasil pemeriksaan, hasil tes manual, potensi bug, dan kode lengkap semua file yang dimodifikasi.

Berhenti setelah Stage 3C. Tunggu audit dan approval.
```

## 6. Prompt Stage 3D — Pengaturan

```text
# STAGE 3D — PENGATURAN

Baca docs/PRD.md, docs/IMPLEMENTATION_GUIDE.md, dan docs/AUDIT_CHECKLIST.md.

Lanjutkan hanya setelah Stage 3C mendapat approval.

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
- pnpm tsc --noEmit
- pnpm eslint
- Uji toggle, dropdown, form, penyimpanan, modal, navigasi, keyboard, dan console.

LAPORAN:
Ringkasan, file berubah, animasi, hasil TypeScript/ESLint, tes manual, potensi bug, dan kode lengkap semua file yang dimodifikasi.

Berhenti setelah Stage 3D. Tunggu audit dan approval.
```

## 7. Prompt Stage 4 — Mobile & PWA

```text
# STAGE 4 — MOBILE & PWA ANIMATION OPTIMIZATION

Baca ketiga dokumen acuan. Lanjutkan hanya setelah seluruh Stage 3 mendapat approval.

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
- pnpm tsc --noEmit
- pnpm eslint
- Uji responsive dan interaksi utama seluruh halaman.
- Nyatakan secara jujur jika perangkat fisik tidak diuji.

LAPORAN:
Ringkasan, file berubah, perbedaan mobile/desktop, temuan responsive, hasil TypeScript/ESLint, tes manual, performa, potensi bug, dan kode lengkap seluruh file yang dimodifikasi.

Berhenti setelah Stage 4. Tunggu audit dan approval.
```

## 8. Prompt Final Audit

```text
# FINAL AUDIT — WEDDING PLANNER ANIMATION

Baca docs/PRD.md, docs/IMPLEMENTATION_GUIDE.md, dan docs/AUDIT_CHECKLIST.md.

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
- pnpm tsc --noEmit
- pnpm eslint

Jangan mengklaim tes manual dilakukan jika belum dilakukan. Jangan langsung melakukan refactor besar. Laporkan temuan terlebih dahulu.

LAPORAN:
1. Kondisi keseluruhan.
2. Halaman dan komponen yang diaudit.
3. Temuan bug berdasarkan prioritas.
4. Temuan performa, accessibility, dan responsive.
5. Hasil TypeScript dan ESLint.
6. Pengujian manual yang benar-benar dilakukan.
7. File yang perlu diperbaiki.
8. Rekomendasi.

Jangan menyatakan proyek final sebelum seluruh temuan kritis dan tinggi diselesaikan dan diverifikasi.
```

## 9. Format laporan yang wajib dipakai

Minta Antigravity menyerahkan:
- Ringkasan pekerjaan.
- File yang dimodifikasi.
- Alasan perubahan setiap file.
- Kode lengkap seluruh file yang dimodifikasi (bukan hanya potongan/diff).
- Hasil perintah pemeriksaan.
- Hasil tes manual dan langkah reproduksi.
- Screenshot atau rekaman jika tersedia.
- Daftar masalah yang belum selesai.

Jangan mengirim hanya ringkasan atau klaim "sudah selesai" untuk proses audit.
