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
