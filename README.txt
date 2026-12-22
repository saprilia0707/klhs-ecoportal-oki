KLHS EcoPortal – OKI Green Future
Revisi teknis: pemuatan peta, daftar kecamatan, validasi GeoJSON, dan identitas pembuat.

PERUBAHAN
- Desain, profil wilayah, hotspot, jasa ekosistem, tekanan, dan rekomendasi dipertahankan.
- Tulisan “Dibuat oleh Sri Aprilia” diletakkan di bagian paling atas.
- Sumber ubin peta utama memakai CARTO Positron tanpa API key; OpenStreetMap tersedia sebagai pilihan lapisan cadangan.
- Tidak lagi memakai titik kantor camat sebagai pengganti poligon kecamatan.
- GeoJSON yang dimuat harus berisi tepat 18 fitur Polygon/MultiPolygon dan nama kecamatan yang sesuai.
- Paket belum menyertakan file poligon karena data batas yang dapat diverifikasi dan didistribusikan ulang tidak tersedia pada ZIP sumber.

CARA MENJALANKAN
1. Ekstrak ZIP ini ke satu folder.
2. Buka index.html dengan browser, atau gunakan VS Code + Live Server.
3. Koneksi internet diperlukan untuk pustaka Leaflet, Chart.js, dan peta dasar. Peta tidak memerlukan API key berbayar.

CARA MEMASANG BATAS KECAMATAN
1. Dapatkan GeoJSON resmi/terverifikasi yang mencakup 18 kecamatan Kabupaten OKI.
2. Pastikan sumber, tahun, lisensi, dan atribut nama kecamatan terdokumentasi. Jangan gunakan titik kantor camat sebagai poligon.
3. Cara otomatis: simpan sebagai data/oki_kecamatan.geojson, lalu unggah bersama file website ke GitHub.
4. Cara manual: buka website, tekan “Muat GeoJSON batas kecamatan”, lalu pilih file GeoJSON.
5. Peta akan menolak file yang bukan FeatureCollection berisi tepat 18 Polygon/MultiPolygon atau nama wilayahnya tidak cocok.

CATATAN DATA SPASIAL
Batas wilayah administrasi untuk visualisasi tidak otomatis menjadi batas hukum. Referensi repo cahyadsn menyebut data disusun mengikuti Kepmendagri No. 300.2.2-2430 Tahun 2025, tetapi geometrinya disederhanakan dan catatan repo masih menyebut perlunya verifikasi/validasi kode. Periksa ketentuan lisensi dan sumber asli sebelum memasukkan file ke portal. API Indonesia menyebut geometri visualisasinya ilustratif dan bukan batas resmi untuk keperluan hukum.

LANGKAH MEMPERBARUI GITHUB (UNTUK PEMULA)
1. Buka https://github.com/saprilia0707/klhs-ecoportal-oki
2. Klik tombol “Add file” lalu “Upload files”.
3. Ekstrak ZIP di komputer. Buka folder hasil ekstrak.
4. Seret semua isi folder (index.html, style.css, script.js, README.txt, dan folder data) ke area unggah GitHub. Jangan unggah folder ZIP sebagai satu file.
5. Jika GitHub bertanya apakah file lama akan diganti, lanjutkan/replace. Pastikan struktur akhirnya: index.html, style.css, script.js, README.txt, data/README_GEOJSON.txt.
6. Di bagian bawah halaman, isi pesan misalnya “Perbaikan peta KLHS EcoPortal”, lalu klik “Commit changes”.
7. Tunggu sekitar 1–5 menit, lalu buka https://saprilia0707.github.io/klhs-ecoportal-oki/ dan tekan Ctrl+F5 untuk memuat versi terbaru.

Jika sudah memperoleh GeoJSON batas kecamatan, unggah juga file itu ke folder data dengan nama persis oki_kecamatan.geojson.


PEMBARUAN PERBAIKAN PETA (v2)
- OpenStreetMap sekarang menjadi peta dasar utama. Tidak memerlukan API key.
- CARTO dihapus dari pilihan peta karena pada situs terpasang menampilkan 'API KEY REQUIRED'.
- Batas poligon 18 kecamatan belum disertakan karena GeoJSON terverifikasi belum tersedia. Jangan menganggap peta dasar sebagai batas kecamatan.
