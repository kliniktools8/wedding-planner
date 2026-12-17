# PRD — Wedding Planner Animation & Motion System

- **Dokumen:** Product Requirements Document
- **Produk:** Wedding Planner
- **Versi:** 1.0
- **Tanggal:** 2 Desember 2026
- **Status:** Draft untuk ditinjau
- **Pemilik keputusan:** User / Product Owner

## 1. Ringkasan

Dokumen ini menetapkan tujuan, ruang lingkup, standar teknis, tahapan implementasi, dan kriteria penerimaan untuk pengembangan sistem animasi dan motion pada aplikasi Wedding Planner.

Tujuan utamanya adalah meningkatkan kualitas pengalaman pengguna melalui animasi yang halus, konsisten, responsif, dan tidak mengganggu fungsi utama aplikasi.

Dokumen ini menjadi acuan bagi implementasi melalui Antigravity dan proses audit sebelum setiap tahap dinyatakan selesai.

> Status Stage 1, Stage 2, dan Stage 3A harus diverifikasi terhadap repository dan hasil audit terakhir. Penyebutan tahap dalam roadmap bukan bukti bahwa seluruh pekerjaan pada tahap tersebut telah selesai atau disetujui.

## 2. Latar Belakang dan Masalah

Animasi yang dibuat secara terpisah berisiko menghasilkan perilaku yang tidak konsisten, duplikasi komponen, pengalaman mobile yang kurang baik, serta bug seperti hydration mismatch dan layout shift.

Diperlukan sistem motion yang terstandarisasi dan proses implementasi bertahap agar perubahan mudah ditinjau serta tidak merusak fitur yang sudah berjalan.

## 3. Tujuan Produk

1. Menyatukan perilaku animasi di seluruh halaman.
2. Membuat interaksi terasa natural dan responsif.
3. Mempertahankan desain visual dan business logic yang telah disetujui.
4. Menjaga pengalaman yang baik pada desktop, mobile, dan PWA.
5. Mendukung aksesibilitas, termasuk `prefers-reduced-motion`.
6. Mengurangi risiko hydration mismatch, layout shift, dan regresi.
7. Membuat komponen animasi dapat digunakan ulang.

## 4. Non-goals

Pekerjaan ini tidak bertujuan untuk:
- Melakukan redesign UI/UX.
- Mengubah business logic atau perhitungan aplikasi.
- Mengubah skema database, autentikasi, atau penyimpanan data.
- Menambah fitur produk baru.
- Mengganti framework atau library animasi tanpa persetujuan.
- Melakukan refactor besar yang tidak diperlukan untuk motion.

## 5. Pengguna dan Platform

- Pengguna utama: pengguna aplikasi Wedding Planner.
- Platform: web desktop, web mobile, dan PWA yang sudah didukung proyek.
- Ukuran viewport referensi mobile untuk QA: 390 × 844 px.
- Ukuran desktop: gunakan breakpoint dan ukuran yang memang didukung proyek.

## 6. Cakupan Fungsional

Animasi dapat diterapkan pada:
- Page/section entrance dan exit.
- Modal, dialog, backdrop, dropdown, popover, dan bottom sheet jika tersedia.
- Kartu dan daftar dinamis.
- Form, validasi, dan feedback.
- Tombol, toggle, switch, dan micro-interactions.
- Progress indicator dan perubahan status.
- Empty state dan loading state yang memang sudah tersedia.

Animasi tidak boleh mengubah hasil atau urutan operasi bisnis.

## 7. Roadmap dan Stage

| Stage | Cakupan | Status awal |
|---|---|---|
| Stage 1 | Design System, motion tokens, MotionPrimitives | Perlu verifikasi repository |
| Stage 2 | Dashboard | Perlu verifikasi repository |
| Stage 3A | Aktivitas & Jadwal | Sudah melalui proses implementasi/audit; status approval final perlu dikonfirmasi |
| Stage 3B | Anggaran & Seserahan | Tahap berikutnya |
| Stage 3C | Vendor & Tamu | Planned |
| Stage 3D | Pengaturan | Planned |
| Stage 4 | Optimasi Mobile & PWA | Planned |
| Final Audit | Audit global dan regression testing | Planned |

### 7.1 Stage 3B — Anggaran & Seserahan

**Anggaran**
- Kartu target anggaran, dana terkumpul, dan kekurangan dana.
- Progress bar.
- Perubahan nominal secara halus jika sesuai.
- Daftar kategori dan item anggaran.
- Tambah, edit, hapus, modal, dan konfirmasi.
- Empty state jika tersedia.

**Seserahan**
- Daftar dan kartu/item seserahan.
- Tambah, edit, dan hapus item.
- Perubahan status checklist.
- Modal, konfirmasi, dan empty state jika tersedia.

### 7.2 Stage 3C — Vendor & Tamu

**Vendor**
- Daftar dan kartu vendor.
- Tambah, edit, hapus, dan perubahan status.
- Detail vendor, form, dropdown, dan empty state.

**Tamu**
- Daftar tamu.
- Tambah, edit, hapus, dan detail tamu.
- RSVP.
- Pencarian dan filter.
- Modal, form, dan empty state.

### 7.3 Stage 3D — Pengaturan

Periksa hanya bagian yang benar-benar tersedia, seperti akun, profil, preferensi, tampilan, toggle, dropdown, form, penyimpanan, dan konfirmasi. Jangan membuat fitur baru.

### 7.4 Stage 4 — Mobile & PWA Optimization

Audit seluruh halaman untuk:
- Modal dan bottom sheet jika tersedia.
- Navigasi mobile, dropdown, popover, dan sticky element.
- Touch interaction dan kenyamanan target sentuh.
- Scroll behavior, overflow, dan layout shift.
- Performa animasi pada perangkat mobile.
- Perilaku PWA yang sudah ada.

Jangan mengubah manifest, service worker, caching, atau instalasi PWA kecuali masalah terkait ditemukan dan disetujui terlebih dahulu.

### 7.5 Final Audit

Lakukan audit menyeluruh pada seluruh halaman dan fondasi motion. Fokus pada konsistensi, aksesibilitas, performa, regresi, dan temuan teknis. Jangan melakukan redesign atau penambahan fitur.

## 8. Persyaratan Non-fungsional dan Standar Motion

1. Gunakan library animasi dan pola yang sudah ada di repository.
2. Reuse MotionPrimitives dan motion tokens; hindari duplikasi.
3. Gunakan `AnimatePresence` hanya jika lifecycle mount/unmount membutuhkannya.
4. Gunakan stable key berbasis ID untuk daftar dinamis.
5. Jangan menggunakan array index sebagai key untuk daftar yang dapat berubah.
6. Hormati `prefers-reduced-motion`.
7. Hindari animasi yang menghambat interaksi atau memperlambat alur kerja.
8. Prioritaskan `transform` dan `opacity` jika sesuai.
9. Hindari nilai non-deterministik saat render SSR/client.
10. Pertahankan fokus keyboard, Escape, backdrop, dan scroll locking sesuai perilaku aplikasi.
11. Jangan mengubah desain atau business logic tanpa persetujuan eksplisit.
12. Jangan mengasumsikan komponen atau fitur ada; periksa implementasi aktual terlebih dahulu.

## 9. Persyaratan Teknis

Stack yang diketahui dari konteks proyek:
- Next.js
- TypeScript
- Tailwind CSS
- Motion / Framer Motion yang telah digunakan proyek

**Instruksi:** verifikasi `package.json`, struktur source, versi dependency, dan pola implementasi aktual sebelum mengubah kode. Jangan memasang atau mengganti dependency tanpa alasan dan persetujuan.

## 10. QA dan Definition of Done

Setiap stage harus memenuhi seluruh kriteria yang relevan:

- [ ] Ruang lingkup tahap sesuai PRD.
- [ ] Tidak ada perubahan business logic yang tidak disetujui.
- [ ] Desain visual yang disetujui tetap terjaga.
- [ ] Animasi berjalan pada kondisi masuk, keluar, dan interaksi terkait.
- [ ] Modal, backdrop, Escape, fokus, dan scroll tetap benar jika relevan.
- [ ] `prefers-reduced-motion` dihormati.
- [ ] TypeScript check dijalankan dan hasil dilaporkan.
- [ ] ESLint dijalankan dan hasil dilaporkan.
- [ ] Pengujian manual benar-benar dilakukan dan hasilnya dilaporkan.
- [ ] Tidak ada bug kritis yang belum diselesaikan.
- [ ] Seluruh file yang berubah tercatat.
- [ ] Kode lengkap file yang dimodifikasi diserahkan untuk audit.
- [ ] Stage mendapat approval sebelum tahap berikutnya.

Perintah standar (sesuaikan hanya jika script repository berbeda):
```bash
pnpm tsc --noEmit
pnpm eslint
```

Jangan menyatakan pengujian berhasil jika perintah tidak dijalankan. Laporkan error/warning yang sudah ada sebelum perubahan secara terpisah jika dapat dibuktikan.

## 11. Proses Kerja dan Approval Gate

Alur wajib untuk setiap stage:

1. Baca PRD, implementation guide, audit checklist, dan source terkait.
2. Periksa struktur proyek dan kondisi kode sebelum perubahan.
3. Implementasikan hanya scope tahap aktif.
4. Jalankan pemeriksaan teknis dan manual yang relevan.
5. Serahkan laporan dan kode lengkap file yang dimodifikasi.
6. Tunggu audit.
7. Perbaiki temuan yang diberikan.
8. Tunggu approval eksplisit sebelum mulai stage berikutnya.

Antigravity tidak boleh melanjutkan ke stage berikutnya secara otomatis.

## 12. Format Laporan Implementasi

Setiap laporan minimal memuat:
1. Ringkasan perubahan.
2. Daftar file yang dimodifikasi.
3. Penjelasan perubahan per halaman/komponen.
4. MotionPrimitives dan tokens yang digunakan.
5. Hasil TypeScript.
6. Hasil ESLint.
7. Hasil pengujian manual.
8. Temuan, keterbatasan, dan potensi bug.
9. Kode lengkap seluruh file yang dimodifikasi.

## 13. Risiko

| Risiko | Mitigasi |
|---|---|
| Hydration mismatch | Hindari nilai non-deterministik dan branch render server/client yang tidak aman |
| Animasi mengganggu interaksi | Uji alur CRUD dan interaksi aktual |
| Duplikasi motion component | Audit reusable primitives sebelum membuat komponen baru |
| Layout shift | Uji ukuran konten dan animasi layout |
| Performa mobile | Optimalkan properti animasi dan uji viewport mobile |
| Regresi business logic | Batasi scope dan lakukan regression testing |
| Klaim QA tidak akurat | Catat perintah dan pengujian yang benar-benar dilakukan |

## 14. Aturan Perubahan Dokumen

- PRD ini adalah acuan scope dan acceptance criteria.
- Perubahan scope harus dicatat dan disetujui.
- Jika source code berbeda dari asumsi dokumen, source code aktual harus diperiksa dan perbedaan dilaporkan.
- Dokumen ini tidak menggantikan audit kode.
- Status setiap stage harus diperbarui berdasarkan bukti implementasi dan approval.

---
**Akhir PRD**
