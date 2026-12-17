# Audit Checklist — Wedding Planner Animation & Motion System

- **Versi:** 1.1
- **Tanggal revisi:** 9 Desember 2026
- **Status:** Draft revisi untuk ditinjau
- **Dokumen utama:** `AGENTS.md`
- **Dokumen status proyek:** `docs/PROJECT_STATUS.md`
- **Dokumen terkait:**
  - `docs/features/motion/PRD.md`
  - `docs/features/motion/IMPLEMENTATION_GUIDE.md`
- **Digunakan untuk:** Audit setiap stage dan Final Audit

## 1. Aturan Audit

### 1.1 Hierarki Dokumentasi

Audit wajib mengikuti hierarki dokumentasi berikut:

1. `AGENTS.md` merupakan aturan tertinggi untuk seluruh pekerjaan proyek.
2. `docs/PROJECT_STATUS.md` merupakan acuan status aktual proyek, progres stage, known issues, hasil pemeriksaan, dan approval.
3. `docs/features/motion/PRD.md` merupakan acuan persyaratan dan scope Motion.
4. `docs/features/motion/IMPLEMENTATION_GUIDE.md` merupakan acuan implementasi setiap stage Motion.
5. `docs/features/motion/AUDIT_CHECKLIST.md` merupakan panduan pemeriksaan dan keputusan audit Motion.

Ketentuan:

- [ ] Audit mengikuti aturan `AGENTS.md`.
- [ ] Status stage diperiksa melalui `docs/PROJECT_STATUS.md`.
- [ ] Scope audit sesuai dengan PRD dan Implementation Guide.
- [ ] Checklist tidak mengesampingkan aturan utama proyek.
- [ ] Konflik dokumentasi dilaporkan sebelum keputusan audit dibuat.
- [ ] Perbedaan status dan bukti aktual dicatat untuk ditindaklanjuti.

### 1.2 Pemeriksaan Umum

- [ ] Scope sesuai stage aktif.
- [ ] PRD dan Implementation Guide diikuti.
- [ ] Tidak ada pekerjaan stage berikutnya tanpa approval.
- [ ] Approval stage sebelumnya sudah diperiksa di `PROJECT_STATUS.md`.
- [ ] Source code yang diaudit sesuai dengan laporan.
- [ ] Semua file yang berubah disebutkan.
- [ ] Kode lengkap file yang berubah tersedia jika diperlukan untuk audit atau diminta secara eksplisit.
- [ ] Tidak ada klaim tes yang tidak didukung bukti.
- [ ] Temuan lama dipisahkan dari regresi baru.
- [ ] Pemeriksaan dilakukan sesuai scope dan tidak memperluas pekerjaan.
- [ ] Hasil audit didukung bukti yang dapat diperiksa.

## 2. Arsitektur dan Reuse

- [ ] MotionPrimitives yang tersedia diperiksa sebelum membuat komponen baru.
- [ ] Motion tokens digunakan secara konsisten.
- [ ] Tidak ada duplikasi komponen tanpa alasan.
- [ ] `AnimatePresence` digunakan sesuai kebutuhan lifecycle.
- [ ] Key daftar dinamis menggunakan ID stabil.
- [ ] Tidak menggunakan index sebagai key untuk daftar yang dapat berubah.
- [ ] Tidak ada dependency baru tanpa persetujuan.
- [ ] Tidak ada refactor di luar scope.
- [ ] Struktur komponen dan arsitektur yang sudah ada tetap terjaga.
- [ ] Tidak ada perubahan business logic yang tidak disetujui.

## 3. Visual dan Motion

- [ ] Animasi masuk dan keluar berjalan benar.
- [ ] Durasi dan easing konsisten dengan sistem motion.
- [ ] Tidak ada animasi berlebihan.
- [ ] Tidak ada flicker atau elemen berkedip.
- [ ] Tidak ada layout shift yang mengganggu.
- [ ] Animasi tidak menghalangi klik atau input.
- [ ] State kosong/loading hanya dianimasikan jika memang tersedia.
- [ ] Tampilan visual yang disetujui tetap terjaga.
- [ ] Transisi antarstate berjalan sesuai perilaku komponen.
- [ ] Tidak ada animasi yang mengubah urutan operasi bisnis.
- [ ] Reduced motion tidak menghasilkan perilaku visual yang mengganggu.

## 4. Modal dan Interaksi

- [ ] Modal terbuka dan tertutup dengan benar.
- [ ] Backdrop berfungsi sesuai perilaku sebelumnya.
- [ ] Escape berfungsi jika memang didukung.
- [ ] Fokus keyboard tidak hilang.
- [ ] Body scroll terkunci dan dipulihkan dengan benar.
- [ ] Tidak ada modal tertinggal setelah unmount.
- [ ] Dropdown/popover tidak terpotong atau salah posisi.
- [ ] Tombol tetap dapat digunakan selama transisi.
- [ ] Tidak ada interaksi ganda akibat animasi.
- [ ] Perilaku klik di luar modal tetap sesuai implementasi sebelumnya.
- [ ] Event listener dibersihkan dengan benar jika digunakan.

## 5. Functional Regression

Centang hanya yang relevan untuk stage aktif.

- [ ] Create / tambah.
- [ ] Read / tampilkan.
- [ ] Update / edit.
- [ ] Delete / hapus.
- [ ] Checklist/status.
- [ ] Pencarian.
- [ ] Filter.
- [ ] RSVP.
- [ ] Perhitungan anggaran.
- [ ] Penyimpanan dan pemuatan ulang.
- [ ] Navigasi.
- [ ] Pengaturan.
- [ ] Validasi form.
- [ ] Konfirmasi tindakan.
- [ ] Perubahan state tidak merusak data yang sudah tersimpan.

## 6. Accessibility

- [ ] `prefers-reduced-motion` dihormati.
- [ ] Kontrol dapat dioperasikan dengan keyboard.
- [ ] Fokus terlihat dan urutannya masuk akal.
- [ ] Status tidak hanya disampaikan melalui animasi.
- [ ] Tidak ada transisi yang menghambat pembaca layar atau input.
- [ ] Target sentuh nyaman pada mobile.
- [ ] Fokus dikembalikan dengan benar setelah modal ditutup jika relevan.
- [ ] Kontrol interaktif memiliki perilaku keyboard yang sesuai.
- [ ] Informasi penting tetap tersedia tanpa animasi.

## 7. Responsive dan PWA

- [ ] Tidak ada horizontal overflow.
- [ ] Tidak ada konten tertutup navigasi atau modal.
- [ ] Modal/bottom sheet sesuai viewport.
- [ ] Scroll tetap natural.
- [ ] Touch interaction bekerja.
- [ ] Desktop tidak mengalami regresi.
- [ ] Perilaku PWA yang sudah ada tetap terjaga.
- [ ] Pengujian perangkat fisik dilaporkan secara jujur.
- [ ] Tidak ada clipping pada elemen yang dianimasikan.
- [ ] Ukuran dan posisi elemen tetap sesuai breakpoint proyek.
- [ ] Navigasi dan sticky element tidak mengganggu konten.

Viewport referensi mobile: **390 × 844 px**.

## 8. Pemeriksaan Teknis

- [ ] `pnpm exec tsc --noEmit` dijalankan jika relevan.
- [ ] Hasil TypeScript dicatat.
- [ ] `pnpm lint` dijalankan jika relevan.
- [ ] Hasil ESLint dicatat.
- [ ] `pnpm build` dijalankan jika relevan.
- [ ] Hasil build dicatat jika dijalankan.
- [ ] Error console diperiksa.
- [ ] Hydration mismatch diperiksa.
- [ ] Nilai non-deterministik saat render diperiksa.
- [ ] Potensi memory leak/event listener diperiksa jika relevan.
- [ ] Temuan lama dipisahkan dari regresi baru.
- [ ] Pemeriksaan sesuai perintah standar dalam `AGENTS.md`.
- [ ] Pemeriksaan tidak diklaim berhasil jika belum dijalankan.
- [ ] Pemeriksaan yang sudah berhasil tidak diulang tanpa alasan jika tidak ada perubahan source.
- [ ] `git diff` diperiksa.
- [ ] Perubahan file sesuai scope dan tercatat dalam laporan.

Jika pemeriksaan tidak relevan atau tidak dapat dijalankan, alasan dan keterbatasannya harus dicatat.

## 9. Audit Stage 3B — Anggaran & Seserahan

### Anggaran

- [ ] Kartu ringkasan anggaran.
- [ ] Progress dana.
- [ ] Perubahan angka.
- [ ] Daftar kategori/item anggaran.
- [ ] Tambah/edit/hapus anggaran.
- [ ] Modal dan konfirmasi anggaran.
- [ ] Empty state jika tersedia.
- [ ] Perhitungan anggaran tetap benar.
- [ ] Penyimpanan data tetap berjalan.

### Seserahan

- [ ] Daftar seserahan.
- [ ] Tambah/edit/hapus seserahan.
- [ ] Checklist seserahan.
- [ ] Perubahan status checklist.
- [ ] Modal dan konfirmasi jika tersedia.
- [ ] Empty state jika tersedia.
- [ ] Data tetap tersimpan setelah pemuatan ulang.

## 10. Audit Stage 3C — Vendor & Tamu

### Vendor

- [ ] Daftar dan kartu vendor.
- [ ] Detail/form vendor.
- [ ] CRUD vendor.
- [ ] Status vendor.
- [ ] Modal dan konfirmasi jika tersedia.
- [ ] Empty state jika tersedia.

### Tamu

- [ ] Daftar tamu.
- [ ] CRUD tamu.
- [ ] Detail tamu.
- [ ] RSVP.
- [ ] Pencarian dan filter.
- [ ] Modal dan empty state jika tersedia.
- [ ] Filter tidak mengganggu tampilan daftar.
- [ ] Perubahan data tidak merusak data tamu yang sudah ada.

## 11. Audit Stage 3D — Pengaturan

- [ ] Section pengaturan.
- [ ] Toggle/switch.
- [ ] Dropdown.
- [ ] Form dan validasi.
- [ ] Penyimpanan.
- [ ] Modal konfirmasi.
- [ ] Navigasi antarbagian.
- [ ] Keyboard interaction.
- [ ] Perubahan preferensi tetap tersimpan.
- [ ] Tidak ada fitur baru di luar scope.

## 12. Audit Stage 4 — Mobile & PWA

- [ ] Dashboard diuji pada viewport mobile.
- [ ] Aktivitas diuji pada viewport mobile.
- [ ] Jadwal diuji pada viewport mobile.
- [ ] Anggaran diuji pada viewport mobile.
- [ ] Seserahan diuji pada viewport mobile.
- [ ] Vendor diuji pada viewport mobile.
- [ ] Tamu diuji pada viewport mobile.
- [ ] Pengaturan diuji pada viewport mobile.
- [ ] Modal dan bottom sheet sesuai viewport jika tersedia.
- [ ] Navigasi dan sticky element berfungsi.
- [ ] Tidak ada horizontal overflow atau clipping.
- [ ] Touch interaction berfungsi.
- [ ] Tidak ada layout shift yang mengganggu.
- [ ] Performa animasi dan render ulang diperiksa.
- [ ] Desktop tidak mengalami regresi.
- [ ] Perilaku PWA yang sudah ada tetap terjaga.
- [ ] Pengujian perangkat fisik dilaporkan secara jujur.
- [ ] Perubahan tidak merusak breakpoint yang sudah didukung.
- [ ] Perubahan manifest, service worker, caching, atau instalasi PWA tidak dilakukan tanpa persetujuan.

## 13. Final Audit — Keseluruhan Aplikasi

### 13.1 Prasyarat Approval

Sebelum Motion Final Audit dimulai, seluruh stage berikut wajib memiliki status **Approved** yang tercatat di `docs/PROJECT_STATUS.md`:

1. Motion Stage 1 — Design System & Motion Tokens.
2. Motion Stage 2 — Dashboard.
3. Motion Stage 3A — Aktivitas & Jadwal.
4. Motion Stage 3B — Anggaran & Seserahan.
5. Motion Stage 3C — Vendor & Tamu.
6. Motion Stage 3D — Pengaturan.
7. Motion Stage 4 — Mobile & PWA.

**Ketentuan:**

- Status `Completed` atau `Implemented` tidak otomatis berarti `Approved`.
- Stage yang sudah selesai diimplementasikan atau lolos pemeriksaan teknis tetap harus melalui proses review dan memperoleh persetujuan eksplisit.
- Jika salah satu stage belum berstatus `Approved`, Motion Final Audit belum boleh dimulai.
- Status dan bukti persetujuan harus sesuai dengan catatan di `docs/PROJECT_STATUS.md`.
- Theme System Stage 4A (Dark Mode) merupakan pekerjaan terpisah dan tidak termasuk dalam daftar prasyarat Motion Final Audit.

### 13.2 Pemeriksaan Keseluruhan

- [ ] Seluruh halaman utama telah diaudit.
- [ ] Design System dan motion tokens diperiksa.
- [ ] MotionPrimitives dan penggunaan AnimatePresence diperiksa.
- [ ] Hydration dan rendering diperiksa.
- [ ] Lifecycle modal dan interaksi diperiksa.
- [ ] Accessibility dan prefers-reduced-motion diperiksa.
- [ ] Responsive dan performa mobile diperiksa.
- [ ] PWA behavior diperiksa.
- [ ] Seluruh functional regression yang relevan diuji.
- [ ] Temuan Critical dan High telah diselesaikan dan diverifikasi.
- [ ] Git diff diperiksa dan sesuai scope.
- [ ] Hasil audit dan bukti pengujian didokumentasikan.
- [ ] Masalah lama dipisahkan dari regresi baru.
- [ ] Status kesiapan proyek dilaporkan berdasarkan bukti.

### 13.3 Batasan Final Audit

- [ ] Audit dilakukan secara read-only.
- [ ] Tidak ada perubahan source code tanpa persetujuan.
- [ ] Tidak ada perubahan dokumentasi tanpa persetujuan.
- [ ] Temuan dilaporkan terlebih dahulu sebelum perbaikan.
- [ ] Rekomendasi perbaikan disusun berdasarkan prioritas.
- [ ] Perbaikan hanya dilakukan setelah mendapat persetujuan eksplisit user.

## 14. Hasil Audit

**Stage:** ____________________

**Tanggal audit:** ____________________

**Commit / branch (jika tersedia):** ____________________

**Auditor:** ____________________

### 14.1 Ringkasan Hasil Pemeriksaan

| Pemeriksaan | Status | Bukti / Keterangan |
|---|---|---|
| TypeScript | | |
| ESLint | | |
| Production build | | |
| Pengujian manual | | |
| Console / hydration | | |
| Responsive | | |
| Accessibility | | |
| Functional regression | | |
| Git diff | | |

Gunakan status yang sesuai:

- **Pass:** pemeriksaan berhasil dan didukung bukti.
- **Fail:** ditemukan masalah.
- **Not Run:** pemeriksaan belum dijalankan.
- **Blocked:** pemeriksaan tidak dapat dilakukan.
- **Not Applicable:** pemeriksaan tidak relevan dengan scope.

### 14.2 Temuan

| ID | Prioritas | File/komponen | Temuan | Rekomendasi | Status |
|---|---|---|---|---|---|
| A-01 | | | | | |
| A-02 | | | | | |
| A-03 | | | | | |

Prioritas:

- **Critical:** aplikasi atau alur utama rusak, data berisiko, atau masalah keamanan.
- **High:** fungsi penting gagal atau regresi besar.
- **Medium:** masalah UX/visual/teknis yang perlu diperbaiki tetapi ada workaround.
- **Low:** inkonsistensi kecil atau polish.

### 14.3 Bukti dan Pengujian

**Pengujian manual yang dilakukan:**

________________________________________________

**Screenshot atau rekaman jika tersedia:**

________________________________________________

**File yang diperiksa / berubah:**

________________________________________________

**Masalah yang sudah ada sebelumnya:**

________________________________________________

**Regresi baru:**

________________________________________________

**Keterbatasan audit:**

________________________________________________

### 14.4 Keputusan

- [ ] Approved — boleh lanjut ke stage berikutnya.
- [ ] Changes requested — perlu revisi dan audit ulang.
- [ ] Blocked — ada masalah yang menghalangi kelanjutan.

**Catatan keputusan:**

________________________________________________

**Approval oleh:** ____________________

**Tanggal approval:** ____________________

Ketentuan keputusan:

- Stage hanya boleh berstatus Approved setelah bukti implementasi, pemeriksaan teknis, dan pengujian yang relevan ditinjau.
- Approval hanya berlaku untuk stage yang secara eksplisit diperiksa dan disetujui.
- Hasil audit dan keputusan approval wajib dicatat dalam `docs/PROJECT_STATUS.md`.
- Status Completed atau Implemented tidak otomatis berarti Approved.
- Stage berikutnya tidak boleh dimulai sebelum approval eksplisit diberikan.

---

**Akhir Audit Checklist**