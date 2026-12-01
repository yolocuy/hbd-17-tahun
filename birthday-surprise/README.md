# Kejutan Ulang Tahun (Static Website)

Website ulang tahun statis berbasis **HTML, CSS, dan JavaScript murni** (tanpa backend, database, framework, atau build tool), dirancang *mobile-first* dan siap di-host di **GitHub Pages**.

## Struktur Folder

```text
.
├── index.html
├── style.css
├── script.js
├── README.md
├── foto/
│   ├── 1.jpg ... 8.jpg
├── gambar/
│   └── hadiah.gif
└── musik/
    └── lagu.mp3
```

## Cara Mengganti Isi

Semua teks dan pengaturan ada di objek `CONFIG` pada bagian paling atas file `script.js`:

1. **Nama, Tanggal Lahir & Kata Sandi**:
   - Ubah `name` menjadi nama pacar.
   - Ubah `birthDate` dengan format `YYYY-MM-DD` (umur akan dihitung otomatis).
   - Ubah `password` sesuai sandi yang diinginkan (tidak peka huruf besar/kecil, spasi otomatis dihapus).
2. **Ucapan & Tanda Tangan**:
   - Edit `message` di `CONFIG` (gunakan `\n\n` untuk memisahkan paragraf agar muncul bertahap per bagian).
   - Edit `signature` untuk tanda tangan di akhir surat.
3. **Foto Galeri (8 foto)**:
   - Ganti file `foto/1.jpg` sampai `foto/8.jpg` dengan foto kalian (usahakan rasio potret 3:4 atau ukuran di bawah 1 MB per foto agar cepat dimuat di ponsel).
   - Ubah teks `caption` masing-masing foto di `CONFIG.photos`.
4. **Lagu Latar**:
   - Ganti `musik/lagu.mp3` dengan lagu pilihanmu (format `.mp3`).
   - File placeholder yang ada saat ini adalah audio hening agar website bisa langsung dites tanpa error.
5. **Animasi Hadiah**:
   - Ganti `gambar/hadiah.gif` dengan animasi hadiah pilihanmu (bisa `.gif` atau `.mp4` dengan mengubah `giftSrc` di `CONFIG`). Jika file tidak ada, tampilan otomatis memakai ilustrasi kado SVG bawaan.

## Cara Mengetes di Ponsel

- **Lewat komputer (jaringan Wi-Fi yang sama)**:
  Jalankan server statis sederhana di folder project, misalnya lewat VS Code ekstensi **Live Server**, atau jalankan di terminal:
  ```bash
  npx serve .
  ```
  Lalu buka alamat IP lokal komputer (misalnya `http://192.168.1.10:3000`) dari browser ponsel.
- **Catatan penting**: Jangan hanya membuka `index.html` langsung lewat `file://` di ponsel karena beberapa browser membatasi pemutaran audio dan path relatif.

## Cara Upload & Aktifkan di GitHub Pages

1. Buat repository baru di GitHub, lalu upload seluruh isi folder ini ke branch `main` (di folder root, bukan di dalam subfolder).
2. Buka **Settings > Pages** di repository GitHub.
3. Pada bagian **Build and deployment**:
   - **Source**: pilih `Deploy from a branch`
   - **Branch**: pilih `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu 1-2 menit, lalu buka link GitHub Pages yang muncul dari browser ponselmu.
