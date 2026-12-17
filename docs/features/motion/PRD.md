# PRD — Wedding Planner Animation & Motion System

- **Dokumen:** Product Requirements Document
- **Produk:** Wedding Planner
- **Versi:** 1.1
- **Tanggal revisi:** 9 Desember 2026
- **Status:** Draft revisi untuk ditinjau
- **Pemilik keputusan:** User / Product Owner

## 1. Ringkasan

Dokumen ini menetapkan tujuan, ruang lingkup, standar teknis, tahapan implementasi, dan kriteria penerimaan untuk pengembangan sistem animasi dan motion pada aplikasi Wedding Planner.

Tujuan utamanya adalah meningkatkan kualitas pengalaman pengguna melalui animasi yang halus, konsisten, responsif, dan tidak mengganggu fungsi utama aplikasi.

Dokumen ini menjadi acuan bagi implementasi melalui Antigravity dan proses audit sebelum setiap tahap dinyatakan selesai.

Status implementasi, verifikasi, dan approval setiap stage tidak ditentukan oleh roadmap dalam PRD ini. Gunakan `docs/PROJECT_STATUS.md` sebagai acuan status proyek aktual.

Penyelesaian implementasi atau keberhasilan static QC tidak otomatis berarti sebuah stage telah mendapat approval.

## 1.1 Hierarki Dokumentasi dan Aturan Utama

Dokumentasi proyek mengikuti ketentuan berikut:

1. `AGENTS.md` merupakan aturan tertinggi dan berlaku untuk seluruh pekerjaan di repository.
2. `docs/PROJECT_STATUS.md` menjadi acuan status aktual proyek, progres stage, known issues, hasil pemeriksaan, dan approval yang tercatat.
3. `docs/features/motion/PRD.md` menjadi acuan persyaratan, tujuan, ruang lingkup, dan acceptance criteria khusus Motion.
4. `docs/features/motion/IMPLEMENTATION_GUIDE.md` menjadi acuan instruksi implementasi setiap stage Motion.
5. `docs/features/motion/AUDIT_CHECKLIST.md` menjadi acuan pemeriksaan dan keputusan audit setiap stage Motion.

Ketentuan:

- Seluruh dokumentasi Motion wajib mengikuti aturan `AGENTS.md`.
- `PROJECT_STATUS.md` digunakan untuk mengetahui status aktual, bukan untuk mengesampingkan aturan utama dalam `AGENTS.md`.
- Jika terdapat konflik aturan atau instruksi, `AGENTS.md` yang berlaku.
- Jika terdapat perbedaan status progres, verifikasi berdasarkan bukti dan selaraskan melalui `docs/PROJECT_STATUS.md`.
- Dokumen Motion tidak boleh mengesampingkan aturan scope, workflow, Quality Control, dan approval dalam `AGENTS.md`.
- Perubahan terhadap aturan utama proyek hanya dapat dilakukan melalui persetujuan eksplisit pemilik proyek.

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

Roadmap berikut menjelaskan pembagian scope pengembangan Motion System. Status aktual implementasi, verifikasi, dan approval setiap stage wajib mengacu pada `docs/PROJECT_STATUS.md`.

| Stage | Cakupan | Referensi status |
|---|---|---|
| Motion Stage 1 | Design System, motion tokens, MotionPrimitives | `docs/PROJECT_STATUS.md` |
| Motion Stage 2 | Dashboard | `docs/PROJECT_STATUS.md` |
| Motion Stage 3A | Aktivitas & Jadwal | `docs/PROJECT_STATUS.md` |
| Motion Stage 3B | Anggaran & Seserahan | `docs/PROJECT_STATUS.md` |
| Motion Stage 3C | Vendor & Tamu | `docs/PROJECT_STATUS.md` |
| Motion Stage 3D | Pengaturan | `docs/PROJECT_STATUS.md` |
| Motion Stage 4 | Optimasi Mobile & PWA | `docs/PROJECT_STATUS.md` |
| Motion Final Audit | Audit global dan regression testing | `docs/PROJECT_STATUS.md` |

Catatan:

- Status dalam roadmap ini tidak menjadi bukti bahwa stage telah selesai atau mendapat approval.
- Setiap penyebutan stage harus menyertakan identitas fitur Motion agar tidak tertukar dengan stage fitur lain.
- Theme System / Dark Mode merupakan pekerjaan terpisah dan bukan bagian dari Motion Stage 4.
- Status Theme System dicatat secara terpisah di `docs/PROJECT_STATUS.md`.

### 7.1 Motion Stage 3B — Anggaran & Seserahan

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

### 7.2 Motion Stage 3C — Vendor & Tamu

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

### 7.3 Motion Stage 3D — Pengaturan

Periksa hanya bagian yang benar-benar tersedia, seperti akun, profil, preferensi, tampilan, toggle, dropdown, form, penyimpanan, dan konfirmasi. Jangan membuat fitur baru.

### 7.4 Motion Stage 4 — Mobile & PWA Optimization

Audit seluruh halaman untuk:

- Modal dan bottom sheet jika tersedia.
- Navigasi mobile, dropdown, popover, dan sticky element.
- Touch interaction dan kenyamanan target sentuh.
- Scroll behavior, overflow, dan layout shift.
- Performa animasi pada perangkat mobile.
- Perilaku PWA yang sudah ada.

Jangan mengubah manifest, service worker, caching, atau instalasi PWA kecuali masalah terkait ditemukan dan disetujui terlebih dahulu.

### 7.5 Motion Final Audit

Lakukan audit menyeluruh pada seluruh halaman dan fondasi motion. Fokus pada konsistensi, aksesibilitas, performa, regresi, dan temuan teknis. Jangan melakukan redesign atau penambahan fitur.

Prasyarat wajib: `Motion Final Audit` hanya boleh dilakukan setelah seluruh stage Motion berikut selesai diimplementasikan dan memiliki status `Approved` di `docs/PROJECT_STATUS.md`:
- `Motion Stage 1 — Design System & Motion Tokens`
- `Motion Stage 2 — Dashboard`
- `Motion Stage 3A — Aktivitas & Jadwal`
- `Motion Stage 3B — Anggaran & Seserahan`
- `Motion Stage 3C — Vendor & Tamu`
- `Motion Stage 3D — Pengaturan`
- `Motion Stage 4 — Mobile & PWA`

`Theme System Stage 4A — Dark Mode` adalah jalur pengembangan terpisah dan tidak termasuk prasyarat `Motion Final Audit`.

### 7.6 Ketentuan Approval Stage

- Roadmap merupakan rencana pengembangan, bukan izin implementasi otomatis.
- Status Planned atau Tahap Berikutnya tidak memberikan izin untuk memulai pekerjaan.
- Setiap stage harus memiliki persetujuan eksplisit sebelum implementasi dimulai.
- Penyelesaian implementasi tidak otomatis berarti stage telah Approved.
- Approval hanya berlaku untuk stage yang secara eksplisit diperiksa dan disetujui.
- Stage berikutnya hanya boleh dimulai setelah audit dan approval stage sebelumnya selesai.
- Jika terdapat temuan yang belum diselesaikan, status stage harus mengikuti hasil audit.
- Status approval harus dicatat berdasarkan keputusan eksplisit pemilik proyek dalam `docs/PROJECT_STATUS.md`.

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

- [ ] Scope pekerjaan sesuai stage aktif.
- [ ] Tidak ada perubahan business logic yang tidak disetujui.
- [ ] Desain visual yang disetujui tetap terjaga.
- [ ] Animasi berjalan sesuai kondisi dan interaksi terkait.
- [ ] Modal, backdrop, Escape, fokus, dan scroll tetap benar jika relevan.
- [ ] `prefers-reduced-motion` dihormati.
- [ ] Pemeriksaan TypeScript dilakukan jika relevan.
- [ ] Pemeriksaan ESLint dilakukan jika relevan.
- [ ] Production build dilakukan jika relevan.
- [ ] Pengujian manual benar-benar dilakukan dan hasilnya dilaporkan.
- [ ] Tidak ada bug kritis yang belum diselesaikan.
- [ ] Seluruh file yang berubah tercatat dan sesuai scope.
- [ ] Perubahan diperiksa menggunakan `git diff`.
- [ ] Hasil pemeriksaan teknis dilaporkan secara akurat.
- [ ] Stage telah melalui audit dan mendapat approval eksplisit.

### Perintah Quality Control

Ikuti perintah standar yang ditetapkan dalam `AGENTS.md`:

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

Pelaksanaan pemeriksaan harus disesuaikan dengan kebutuhan dan scope pekerjaan.

Ketentuan:

- Jangan mengklaim pemeriksaan berhasil jika belum dijalankan.
- Jangan mengulang pemeriksaan yang sudah berhasil apabila tidak ada perubahan source setelah pemeriksaan tersebut.
- Pisahkan temuan lama dari regresi yang disebabkan perubahan terbaru.
- Jika suatu pemeriksaan tidak relevan atau tidak dapat dijalankan, jelaskan alasannya.
- Jangan memperbaiki masalah di luar scope tanpa persetujuan.

## 11. Proses Kerja dan Approval Gate

Seluruh workflow wajib mengikuti `AGENTS.md` sebagai aturan utama proyek.

Alur setiap stage:

1. Baca `AGENTS.md`, `docs/PROJECT_STATUS.md`, dan bagian dokumentasi Motion yang relevan dengan stage aktif.
2. Periksa source code dan komponen terkait.
3. Catat kondisi awal serta potensi masalah yang sudah ada.
4. Implementasikan hanya perubahan yang telah disetujui.
5. Jalankan Quality Control yang relevan.
6. Periksa `git diff` dan pastikan tidak ada perubahan di luar scope.
7. Serahkan laporan implementasi beserta hasil pemeriksaan aktual.
8. Berhenti dan tunggu audit serta persetujuan eksplisit.

Ketentuan:

- Jangan melakukan full repository scan kecuali diminta.
- Jangan membaca ulang seluruh dokumentasi jika bagian relevan sudah cukup.
- Jangan mengubah file di luar scope.
- Jangan memperluas pekerjaan tanpa persetujuan.
- Jangan melanjutkan ke stage berikutnya secara otomatis.
- Setiap stage memerlukan approval tersendiri.
- Jika ditemukan konflik antara dokumentasi dan implementasi aktual, berhenti dan laporkan sebelum melakukan perubahan.
- Jika status dalam `PROJECT_STATUS.md` tidak sesuai dengan bukti aktual, laporkan perbedaannya sebelum melanjutkan pekerjaan.

## 12. Format Laporan Implementasi

Setiap laporan minimal memuat:

1. Ringkasan pekerjaan.
2. Daftar file yang dimodifikasi.
3. Alasan dan penjelasan perubahan.
4. MotionPrimitives dan tokens yang digunakan.
5. Hasil TypeScript.
6. Hasil ESLint.
7. Hasil build jika dijalankan.
8. Pengujian manual yang benar-benar dilakukan.
9. Temuan, keterbatasan, dan potensi bug.
10. Hasil pemeriksaan `git diff`.

Format ini merupakan pelengkap khusus pekerjaan Motion. Persyaratan pelaporan minimum dalam `AGENTS.md` tetap wajib dipenuhi.

Kode lengkap file yang dimodifikasi diberikan apabila diperlukan untuk pemeriksaan atau diminta secara eksplisit.

Laporan harus ringkas, akurat, dan tidak mengulang seluruh riwayat proyek maupun isi PRD.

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
- Status setiap stage harus mengacu pada `docs/PROJECT_STATUS.md` dan diperbarui berdasarkan bukti implementasi, hasil audit, serta approval eksplisit.
- Perubahan terhadap PRD harus tetap mengikuti hierarki dokumentasi pada Bagian 1.1.

---

**Akhir PRD**