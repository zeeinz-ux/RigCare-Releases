# RigCare

RigCare adalah aplikasi desktop Windows ringan yang menghadirkan pemantauan kesehatan hardware tingkat lanjut dan pendamping produktivitas harian dalam antarmuka Dynamic Island.

Halaman rilis web tersedia di: `https://zeeinz-ux.github.io/RigCare-Releases/`

## Ringkasan Fitur

- **Hardware Telemetry & Predictive Diagnostics**: Pemantauan suhu CPU/GPU via Ring0 MSR dan WMI, Fan-Stop Guard, kesehatan S.M.A.R.T. SSD/NVMe dan baterai, pelacakan Idle Floor Drift untuk prediksi pembersihan/repasta, serta ekspor PDF Health Report.
- **Zero-Lag Gaming & Auto-Start**: Kanvas tunggal ringan berbasis WebView2, auto-hide saat game fullscreen berjalan, shortcut summon tanpa mencuri fokus jendela (`WS_EX_NOACTIVATE`), dan auto-boot bebas pop-up UAC.
- **Immersive Media & Live Lyrics**: Kontrol pemutaran SMTC, mixer audio per-aplikasi, serta lirik tersinkronisasi secara real-time.
- **Inclusive Worship & Daily Companion**: Jadwal ibadah otomatis (Islam astronomis dengan kurva Matahari/Bulan, Kristen, Hindu, Buddha, dan Custom), Hydration Ring Tracker, Temporary File & Folder Shelf, Quick Google Translate, serta Voice-to-Clipboard.

## Instalasi

### PowerShell (1 Baris)

Buka Windows PowerShell, lalu jalankan perintah berikut untuk mengunduh dan menjalankan installer `.exe` terbaru secara otomatis:

```powershell
irm https://zeeinz-ux.github.io/RigCare-Releases/install.ps1 | iex
```

### Unduhan Manual (.exe)

1. Buka halaman **[Releases](https://github.com/zeeinz-ux/RigCare-Releases/releases)** atau landing page **[RigCare Releases](https://zeeinz-ux.github.io/RigCare-Releases/)**.
2. Unduh aset installer Windows `.exe` versi terbaru.
3. Jalankan file installer dan ikuti petunjuk pemasangan. Jika Windows SmartScreen muncul pada rilis baru, pilih **More info** lalu **Run anyway**.

## Persyaratan Sistem

- Windows 10 atau Windows 11 (64-bit)
- Microsoft Edge WebView2 Runtime (umumnya sudah terpasang di Windows 10 dan 11)
- Koneksi internet hanya dibutuhkan saat mengunduh installer, memeriksa pembaruan, mengambil lirik, atau menggunakan terjemahan cepat

## Pembaruan & Keamanan

Aplikasi utama RigCare berjalan tanpa hak administrator. Komponen worker sensor terpisah meminta izin secara terisolasi untuk membaca telemetri hardware Ring0/WMI. Pembaruan aplikasi dapat diperiksa langsung dari dalam RigCare melalui repositori ini.
