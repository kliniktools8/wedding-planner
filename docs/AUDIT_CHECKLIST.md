# Audit Checklist — Wedding Planner Animation & Motion System

- **Versi:** 1.0
- **Tanggal:** 2 Desember 2026
- **Digunakan untuk:** Audit setiap stage dan Final Audit

## 1. Aturan Audit

- [ ] Scope sesuai stage aktif.
- [ ] PRD dan Implementation Guide diikuti.
- [ ] Tidak ada pekerjaan stage berikutnya tanpa approval.
- [ ] Source code yang diaudit sesuai dengan laporan.
- [ ] Semua file yang berubah disebutkan.
- [ ] Kode lengkap file yang berubah tersedia.
- [ ] Tidak ada klaim tes yang tidak didukung bukti.

## 2. Arsitektur dan Reuse

- [ ] MotionPrimitives yang tersedia diperiksa sebelum membuat komponen baru.
- [ ] Motion tokens digunakan secara konsisten.
- [ ] Tidak ada duplikasi komponen tanpa alasan.
- [ ] `AnimatePresence` digunakan sesuai kebutuhan lifecycle.
- [ ] Key daftar dinamis menggunakan ID stabil.
- [ ] Tidak menggunakan index sebagai key untuk daftar yang dapat berubah.
- [ ] Tidak ada dependency baru tanpa persetujuan.
- [ ] Tidak ada refactor di luar scope.

## 3. Visual dan Motion

- [ ] Animasi masuk dan keluar berjalan benar.
- [ ] Durasi dan easing konsisten dengan sistem motion.
- [ ] Tidak ada animasi berlebihan.
- [ ] Tidak ada flicker atau elemen berkedip.
- [ ] Tidak ada layout shift yang mengganggu.
- [ ] Animasi tidak menghalangi klik atau input.
- [ ] State kosong/loading hanya dianimasikan jika memang tersedia.
- [ ] Tampilan visual yang disetujui tetap terjaga.

## 4. Modal dan Interaksi

- [ ] Modal terbuka dan tertutup dengan benar.
- [ ] Backdrop berfungsi sesuai perilaku sebelumnya.
- [ ] Escape berfungsi jika memang didukung.
- [ ] Fokus keyboard tidak hilang.
- [ ] Body scroll terkunci dan dipulihkan dengan benar.
- [ ] Tidak ada modal tertinggal setelah unmount.
- [ ] Dropdown/popover tidak terpotong atau salah posisi.
- [ ] Tombol tetap dapat digunakan selama transisi.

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

## 6. Accessibility

- [ ] `prefers-reduced-motion` dihormati.
- [ ] Kontrol dapat dioperasikan dengan keyboard.
- [ ] Fokus terlihat dan urutannya masuk akal.
- [ ] Status tidak hanya disampaikan melalui animasi.
- [ ] Tidak ada transisi yang menghambat pembaca layar atau input.
- [ ] Target sentuh nyaman pada mobile.

## 7. Responsive dan PWA

- [ ] Tidak ada horizontal overflow.
- [ ] Tidak ada konten tertutup navigasi atau modal.
- [ ] Modal/bottom sheet sesuai viewport.
- [ ] Scroll tetap natural.
- [ ] Touch interaction bekerja.
- [ ] Desktop tidak mengalami regresi.
- [ ] Perilaku PWA yang sudah ada tetap terjaga.
- [ ] Pengujian perangkat fisik dilaporkan secara jujur.

## 8. Pemeriksaan Teknis

- [ ] `pnpm tsc --noEmit` dijalankan.
- [ ] Hasil TypeScript dicatat.
- [ ] `pnpm eslint` dijalankan.
- [ ] Hasil ESLint dicatat.
- [ ] Error console diperiksa.
- [ ] Hydration mismatch diperiksa.
- [ ] Nilai non-deterministik saat render diperiksa.
- [ ] Potensi memory leak/event listener diperiksa jika relevan.
- [ ] Temuan lama dipisahkan dari regresi baru.

## 9. Audit Stage 3B — Anggaran & Seserahan

- [ ] Kartu ringkasan anggaran.
- [ ] Progress dana.
- [ ] Perubahan angka.
- [ ] Daftar kategori/item anggaran.
- [ ] Tambah/edit/hapus anggaran.
- [ ] Modal dan konfirmasi anggaran.
- [ ] Daftar seserahan.
- [ ] Tambah/edit/hapus seserahan.
- [ ] Checklist seserahan.
- [ ] Empty state jika tersedia.

## 10. Audit Stage 3C — Vendor & Tamu

- [ ] Daftar dan kartu vendor.
- [ ] Detail/form vendor.
- [ ] CRUD vendor.
- [ ] Status vendor.
- [ ] Daftar tamu.
- [ ] CRUD tamu.
- [ ] RSVP.
- [ ] Pencarian dan filter.
- [ ] Modal dan empty state jika tersedia.

## 11. Audit Stage 3D — Pengaturan

- [ ] Section pengaturan.
- [ ] Toggle/switch.
- [ ] Dropdown.
- [ ] Form dan validasi.
- [ ] Penyimpanan.
- [ ] Modal konfirmasi.
- [ ] Navigasi antarbagian.

## 12. Hasil Audit

**Stage:** ____________________

**Tanggal audit:** ____________________

**Commit / branch (jika tersedia):** ____________________

### Temuan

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

### Keputusan

- [ ] Approved — boleh lanjut ke stage berikutnya.
- [ ] Changes requested — perlu revisi dan audit ulang.
- [ ] Blocked — ada masalah yang menghalangi kelanjutan.

**Catatan keputusan:** ____________________

**Approval oleh:** ____________________

> Stage hanya boleh berstatus Approved setelah bukti implementasi, pemeriksaan teknis, dan pengujian yang relevan ditinjau.
