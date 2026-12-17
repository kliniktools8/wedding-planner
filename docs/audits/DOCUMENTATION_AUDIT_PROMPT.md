# DOCUMENTATION AUDIT — WEDDING PLANNER

## OBJECTIVE

Lakukan audit read-only terhadap seluruh dokumentasi Wedding Planner sebelum proses penataan dan penyalinan dokumentasi ke dalam repository.

User telah memutuskan:
- Seluruh dokumentasi proyek akan dikelola di dalam repository.
- Dokumen lama harus disalin, bukan dipindahkan.
- Dokumen asli di luar repository harus tetap utuh.
- Belum ada izin untuk membuat, memindahkan, menyalin, mengedit, atau menghapus file.

## 1. MANDATORY RULES

1. Ikuti seluruh aturan dalam `AGENTS.md`.
2. Gunakan hasil audit dan informasi yang sudah tersedia jika masih relevan.
3. Jangan melakukan full repository scan.
4. Jangan mengubah source code atau konfigurasi.
5. Jangan membuat folder atau file.
6. Jangan menyalin atau memindahkan dokumen.
7. Jangan menghapus atau menimpa file.
8. Jangan mengubah isi dokumentasi.
9. Jangan menjalankan perintah yang mengubah repository.
10. Berhenti setelah audit dan rekomendasi selesai.

## 2. REPOSITORY AUDIT

Periksa secara terbatas:

- Root repository.
- Folder `docs` jika sudah tersedia.
- `AGENTS.md`.
- `package.json`.
- `eslint.config.mjs`.
- `.gitignore`.
- Git status dan branch aktif.

Identifikasi:
- Apakah folder `docs` sudah ada?
- Apakah terdapat dokumentasi yang sudah tersimpan di repository?
- Apakah ada file dengan nama yang sama dengan dokumen sumber?
- Apakah ada perubahan lokal yang belum di-commit?
- Apakah ada konfigurasi yang dapat memengaruhi dokumentasi?

Jangan membaca source code aplikasi yang tidak berkaitan.

## 3. SOURCE DOCUMENTATION AUDIT

Periksa dokumen sumber di folder `docs` workspace yang berada di luar repository.

Dokumen yang telah diketahui:
- `architecture.md`
- `PRD.md`
- `IMPLEMENTATION_GUIDE.md`
- `AUDIT_CHECKLIST.md`

Periksa juga apakah ada dokumen lain yang belum teridentifikasi.

Untuk setiap dokumen, catat:
- Nama file.
- Lokasi.
- Ukuran atau jumlah halaman/baris jika tersedia.
- Tujuan dokumen.
- Kategori.
- Hubungan dengan dokumen lain.
- Apakah terdapat referensi path yang perlu disesuaikan.
- Apakah ada potensi duplikasi atau konflik.

Jangan mengubah isi dokumen sumber.

## 4. DOCUMENTATION STRUCTURE REVIEW

Evaluasi struktur target berikut:

```text
docs/
├── PROJECT_STATUS.md
├── architecture/
│   └── architecture.md
└── features/
    ├── motion/
    │   ├── PRD.md
    │   ├── IMPLEMENTATION_GUIDE.md
    │   └── AUDIT_CHECKLIST.md
    └── dark-mode/
        └── [existing approved documents only]
```

Jangan membuat struktur tersebut sekarang.

Berikan rekomendasi jika ada struktur yang lebih tepat berdasarkan dokumen yang benar-benar ditemukan.

Jangan membuat dokumen kosong atau placeholder tanpa persetujuan.

## 5. CONSISTENCY AUDIT

Periksa potensi ketidaksesuaian antara:

- `AGENTS.md`
- Architecture document
- Motion PRD
- Motion Implementation Guide
- Motion Audit Checklist
- Dokumentasi Dark Mode jika tersedia
- Konfigurasi aktual repository

Fokus pada:
- Perintah TypeScript, ESLint, dan build.
- Approval workflow.
- Status stage.
- Lokasi dokumentasi.
- Aturan implementasi.
- Kriteria QC.
- Dokumentasi yang mungkin sudah kedaluwarsa.

Jangan memperbaiki konflik. Cukup laporkan dan berikan rekomendasi.

## 6. PROJECT_STATUS.md REQUIREMENTS

Evaluasi informasi yang tersedia untuk menyusun `PROJECT_STATUS.md`.

Pisahkan:
- Fakta yang sudah terverifikasi.
- Status yang perlu verifikasi.
- Pekerjaan yang masih berlangsung.
- Known issues.
- Pekerjaan yang sudah mendapatkan approval.
- Pekerjaan yang belum mendapatkan approval.

Jangan mengarang status Completed atau Approved.

## 7. REQUIRED REPORT

Serahkan laporan dengan format:

1. Repository structure.
2. Existing documentation inventory.
3. Source document inventory.
4. Documentation duplication/conflict.
5. Technical command verification.
6. Recommended documentation structure.
7. Proposed copy mapping (source → destination).
8. PROJECT_STATUS.md information availability.
9. Risks and recommendations.
10. Exact files that would be created or copied in the next stage.

## 8. FINAL RESTRICTION

Ini hanya tugas AUDIT.

Jangan:
- Membuat folder.
- Membuat PROJECT_STATUS.md.
- Menyalin dokumen.
- Mengedit AGENTS.md.
- Mengubah PRD.
- Mengubah source code.
- Melakukan commit atau push.

Setelah laporan selesai, BERHENTI dan tunggu persetujuan user.

Jangan melanjutkan ke implementasi secara otomatis.