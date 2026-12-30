# Kotoba · Kihongo

Aplikasi web belajar bahasa Jepang dalam bahasa Indonesia. Buka Hondana untuk memilih deck, lalu pilih Pelajari atau Mulai Kuis. Untuk latihan harian, pilih Mulai hutang di beranda.

## Cara latihan

- Kuis kosakata memberi petunjuk dan dorongan setelah jawaban salah. Setelah tiga kesalahan pada kartu yang sama dalam satu deck, kartu beristirahat sampai hari berikutnya menurut waktu perangkat. Semua arah dihitung bersama. Jawaban benar yang lambat (Hard) tidak menambah hitungan kesalahan.
- Kartu yang dijeda tetap menjadi hutang. Sesi target yang melewati kartu tersebut tidak mendapat tanda tamat enam arah.
- Setelah setidaknya tiga kesalahan kumulatif, kartu bisa masuk Kartu Bandel otomatis. Kartu otomatis keluar setelah Good atau Easy pada tiga hari berbeda sesudah hari kesalahan terakhir. Again atau Hard mengulang hitungan. Penanda manual dan penanda lama tetap dipertahankan.
- Batas awal interval pengulangan adalah 180 hari. Interval naik bertahap. Pengaturan yang sudah disimpan tetap dipakai. Pilih 0 untuk menonaktifkan batas tetap. Tanggal target, jika diisi, juga membatasi interval.

## Antrean harian

Hutang lama didahulukan, lalu kartu jatuh tempo dan kartu bandel. Folder Jaga ingatan memiliki jatah tersendiri. Pengurangan kata baru dapat dimatikan di pengaturan.

| Hutang aktif | Batas adaptif kata baru |
| --- | ---: |
| 0–20 | Sesuai pengaturan |
| 21–50 | 30 |
| 51–100 | 15 |
| 101–150 | 5 |
| 151 atau lebih | 0 |

Jika batas pribadimu lebih rendah, aplikasi memakai batas itu.

## Menjaga progres

Data aktif deck dan SRS disimpan di localStorage. Paper JLPT impor menggunakan IndexedDB jika tersedia. Data terikat pada browser dan alamat situs.

1. Pilih Backup dan periksa file JSON di folder Unduhan sebelum menekan Sudah.
2. Untuk menyimpan satu salinan tambahan di IndexedDB, pilih Cadangan lokal di perangkat ini lalu Simpan salinan. Perbarui secara manual. Menghapus data situs juga menghapus salinan ini.
3. Untuk pindah perangkat, pindahkan file JSON dan pilih Restore di perangkat tujuan. Cadangkan data tujuan terlebih dahulu karena restore mengganti data aktif. Salinan lokal dapat diunduh sebagai JSON untuk dipulihkan dengan cara yang sama.
4. Jika penyimpanan penuh, segera unduh backup sebelum menutup tab. Perubahan yang masih di memori dapat hilang saat browser ditutup.

## Menjalankan secara lokal

Jalankan `python3 -m http.server 8000` dari direktori repositori dan buka [Kihongo lokal](http://localhost:8000/). Gunakan profil browser terpisah untuk pengujian dengan data contoh.

## Latihan

Buka **Latihan** di sebelah JLPT. Kalimat, Kaiwa, Konjugasi, dan Master Kanji ada di dua baris teratas dari 14 aktivitas. Hasil latihan tersimpan terpisah dari SRS.

- **Choukai** dan **Dikte** memakai 12 dialog pendek. Dengarkan percakapan dan jawab pertanyaan, atau tulis ucapan yang diputar dalam kana atau tulisan aslinya.
- **Shunkan Sakubun** menyediakan timer 5, 10, atau 15 detik. Pilih materi deck atau paket perbandingan kasual dan sopan.
- **Mensetsu** membaca kartu dari folder MENSETSU atau 面接. Pertanyaan berasal dari kolom kanji, jawaban dari kolom arti. Jika punya paket audio pribadi, buka Audio Mensetsu lalu pilih file JSON di sana. Paket terpisah dari backup progres.
- Untuk kedua latihan lisan, mulai waktu dan rekaman dengan tombol masing-masing. Putar ulang dan nilai sendiri sebelum pindah soal. Rekaman dibuang saat meninggalkan soal.
- **Dokkai** dan **Keigo** menawarkan latihan N5–N3 dengan penjelasan jawaban.
- **Analisis** mengurutkan akurasi enam arah dari kuis kosakata, lalu menyediakan hingga 20 soal latihan per arah.
- **Simulasi LINE** adalah obrolan lokal berskenario yang memakai kata kunci. Tidak ada pesan yang dikirim ke LINE.
- **Nikki** menyimpan jurnal per tanggal di browser. Isi jurnal ikut dalam backup JSON. Gunakan salinan pribadi untuk menjaga privasi.
- **Survival** memberi tiga nyawa per sesi dengan maksimal 100 kartu.

Audio umum dalam `audio/latihan-audio.js` dan `audio/kaiwa-mei.js` dibuat dengan Open JTalk dan HTS Voice Mei © 2009–2013 Nagoya Institute of Technology ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Audio untuk kalimat dinamis mengikuti dukungan suara Jepang perangkat. Mikrofon membutuhkan izin browser dan umumnya HTTPS atau localhost.


## Pengembangan

Jalankan `python -m http.server 8000 --bind 127.0.0.1` dan buka http://127.0.0.1:8000/. Urutan modul di index.html dipakai juga oleh pembuat HTML portable. Modul inti ada di js/, aktivitas di latihan/, tampilan di css/. Modul berbagi fungsi lewat window.Kihongo. Service worker menyimpan halaman dan modul untuk akses offline. Buka latihan bersuara saat online terlebih dahulu untuk menyimpan audionya.

Jalankan `python tools/portable.py` untuk menghasilkan dist/Kihongo.html dengan audio dan soal lokal jika tersedia di soal/*.txt (isi JSON). Untuk salinan pribadi tambahkan `--patterns paket.json`. Simpan paket pribadi dan hasilnya di luar Git. Progres belajar tetap di browser. Gunakan backup sebelum pindah alamat atau perangkat.

Untuk uji setelah membuat HTML, pasang Playwright dengan `python -m pip install playwright`, jalankan `python -m playwright install chromium`, lalu `python tests/smoke.py`.
