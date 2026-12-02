# RigCare

RigCare adalah aplikasi Windows yang menampilkan pemantauan suhu dan kesehatan hardware PC atau laptop dalam antarmuka Dynamic Island.

## Unduh

Installer Windows tersedia di halaman **[Releases](https://github.com/zeeinz-ux/RigCare-Releases/releases)**. Pilih versi terbaru, lalu unduh file installer `.exe`.

> Jika belum ada rilis yang ditampilkan, installer publik belum tersedia.

## Persyaratan

- Windows 10 atau Windows 11, 64-bit
- WebView2 Runtime (umumnya sudah tersedia di Windows 10/11)
- Koneksi internet hanya diperlukan untuk mengunduh installer dan memeriksa pembaruan

## Instalasi

### PowerShell

Jalankan perintah ini di PowerShell untuk mengunduh dan menjalankan installer terbaru:

```powershell
irm https://github.com/zeeinz-ux/RigCare-Releases/releases/latest/download/install.ps1 | iex
```

### Command Prompt (CMD)

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/zeeinz-ux/RigCare-Releases/releases/latest/download/install.ps1 | iex"
```

Perintah terminal tersedia pada rilis yang menyertakan asset `install.ps1`. Jika asset belum tersedia atau perintah menghasilkan 404, gunakan instalasi manual:

1. Unduh installer `.exe` dari halaman [Releases](https://github.com/zeeinz-ux/RigCare-Releases/releases).
2. Jalankan file `.exe` dan ikuti petunjuk pemasangan.
3. Saat aplikasi meminta izin administrator untuk worker sensor, setujui jika Anda ingin pembacaan sensor hardware.

RigCare menjalankan aplikasi utama tanpa hak administrator. Komponen worker sensor meminta izin terpisah untuk membaca data hardware.

## Pembaruan

RigCare dapat memeriksa pembaruan dari dalam aplikasi. Rilis dan metadata pembaruan dipublikasikan di repositori ini.

## Catatan

Repositori ini digunakan untuk distribusi installer dan artefak rilis RigCare. Ketersediaan unduhan mengikuti rilis yang dipublikasikan di halaman **[Releases](https://github.com/zeeinz-ux/RigCare-Releases/releases)**.
