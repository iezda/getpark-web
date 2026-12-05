# GetPark Bridge

Program kecil yang berjalan di **mini PC / Raspberry Pi di pos gerbang**. Ia menghubungkan semua alat di gerbang dengan layar `/display`:

```
Kamera LPR ──HTTP──►┐
Controller palang ─USB─►│                 ┌──► Layar gerbang (Chromium kiosk / tablet)
Reader e-money ──USB──►│  GetPark Bridge  ├──► Relay palang (lewat controller)
Pemindai QR ───USB──►│   :8080          ├──► Backend / dashboard (sinkron, bisa offline)
QRIS (backend) ─HTTP──►┘                 └──► Panel operator  http://<ip-pc>:8080/
```

- Tanpa dependensi wajib (Node.js 18+). Port serial memakai `serialport` jika terpasang, atau `stty` bawaan Linux.
- Tetap jalan saat internet putus: sesi parkir & transaksi disimpan di `data/` lalu dikirim ke backend saat online lagi.
- Tarif dan QR member memakai rumus yang sama dengan dashboard.

## Coba dulu tanpa alat (mode simulasi)

```bash
cd bridge
cp config.example.json config.json
cp members.example.json members.json
node getpark-bridge.js config.json
```

Buka:
- **Panel operator & simulasi:** http://localhost:8080/ (isi token dari `adminToken`)
- **Layar gerbang keluar:** http://localhost:8080/display?gate=OUT-1
- **Layar gerbang masuk:** http://localhost:8080/display?gate=IN-1

Di panel, tekan **Kendaraan datang** → layar membaca plat → tarif → **Tap e-money / QRIS terbayar / Scan QR member** → palang terbuka → **Kendaraan lewat**.

Tes otomatis: `npm test`: `test/peers.test.js` (6 skenario dua Pi: antre saat Pi mati, sinkron sesi & saldo) dan `test/flow.test.js` (12 skenario: masuk, keluar, gratis masa tenggang, tanpa data masuk, QRIS, QR member + potong saldo, QR palsu, bantuan, offline, webhook kamera).

## Alur di gerbang

| Gerbang | Kejadian | Layar | Palang |
|---|---|---|---|
| Masuk | Kendaraan di loop 1 | `detect` | |
| | Kamera kirim plat | `plate` → `entry_ok` (sesi dibuat) | BUKA |
| | Kendaraan lewat loop 2 | `idle` | TUTUP (oleh controller) |
| Keluar | Kamera kirim plat | `plate` → `fee` (durasi & tarif) | |
| | Tap kartu / QRIS lunas / QR member | `processing` → `paid` | BUKA |
| | Saldo kurang / kartu gagal | `fail` → kembali ke `fee` | |
| Semua | Tombol bantuan (fisik atau tahan layar 2 detik) | `help` + notifikasi | |

Aturan tarif: `[jam pertama, tiap jam berikutnya, maksimal per hari]` per jenis kendaraan. Keluar dalam `graceMinutes` = gratis. Plat tanpa data masuk dikenakan tarif harian (`lostSessionFee`). Member: diskon 50% (minimal Rp500), dipotong dari saldo member.

## Pasang di lokasi

1. **Mini PC** (Ubuntu/Debian/Raspberry Pi OS): pasang Node.js 18+ dan Chromium. Salin repo ke `/opt/getpark`.
2. **Config:** `cp config.hardware.example.json config.json`, lalu isi:
   - `adminToken`, `lprToken`, `member.secret`: ganti dengan teks acak panjang.
   - port USB tiap alat (`ls /dev/serial/by-id/` untuk nama yang tetap).
   - `backend.url` / `apiKey` jika sudah ada server pusat (kosongkan = berdiri sendiri).
3. **Controller palang:** upload `firmware/gate-controller/gate-controller.ino` ke Arduino Nano/Uno/ESP32. Wiring ada di kepala file:
   - loop/photo-eye ke LOOP1/LOOP2,
   - relay ke terminal OPEN/CLOSE papan motor palang,
   - tombol bantuan, lampu hijau/merah/kuning.

   Firmware **tidak akan menutup palang selama ada kendaraan di loop 2** (anti-jepit), walau PC error.
4. **Kamera LPR:** arahkan "HTTP notification / alarm server" kamera ke
   `http://<ip-pc>:8080/api/lpr?gate=IN-1&token=<lprToken>`.
   Bisa JSON (`{"plate":"G 1784 KT","type":"car","confidence":98}`) atau XML ANPR gaya Hikvision.
5. **Reader e-money:** reader bank butuh SAM dan SDK resmi dari bank. Jalankan SDK di program pembantu yang bicara protokol baris berikut lewat serial:
   - Bridge ke reader: `ARM <nominal> <ref>`
   - Reader ke bridge: `CARD <bank> <no> <saldo>` / `OK <no> <nominal> <saldo> <ref>` / `ERR BAL|READ|NET`
6. **Pemindai QR:** scanner 2D mode USB-COM, setiap hasil scan diakhiri Enter.
7. **QRIS:** backend Anda membuat QRIS dinamis (Xendit/Midtrans/bank) di `POST {backend}/qris`, lalu memanggil `POST /api/qris/paid` saat lunas.
8. **Jalankan otomatis:**
   ```bash
   sudo cp systemd/getpark-bridge.service /etc/systemd/system/ && sudo systemctl enable --now getpark-bridge
   cp systemd/getpark-display.service ~/.config/systemd/user/ && systemctl --user enable --now getpark-display
   ```
   Ubah `gate=OUT-1` di file display service sesuai gerbangnya. **Tablet Android:** buka `http://<ip-pc>:8080/display?gate=OUT-1` di Fully Kiosk Browser.

## Raspberry Pi Zero 2 W + layar 7"/10" (satu Pi per gerbang)

```
            LAN / switch PoE lokasi (192.168.10.x)
   ┌──────────────────────┬───────────────────────┐
 Pi IN-1 (.11)          Pi OUT-1 (.12)         Kamera LPR IN/OUT
 bridge + layar 7"      bridge + layar 10"     → POST /api/lpr ke Pi gerbangnya
   │ GPIO UART            │ GPIO UART
 ESP32 palang IN        ESP32 palang OUT
   │ USB hub              │ USB hub: layar sentuh · pemindai QR · reader e-money
```

Pi gerbang masuk mengirim data kendaraan masuk ke Pi gerbang keluar (dan sebaliknya saat keluar) lewat `peers`. Jika kabel LAN putus, data diantrekan di kartu SD dan dikirim ulang otomatis. Saat menyala, Pi juga menarik sesi yang terlewat dari Pi lain.

**Model Pi:** wajib **Raspberry Pi Zero 2 W**. Zero/Zero W generasi pertama (ARMv6) tidak sanggup menjalankan Chromium, dan script akan menolak. Pi 3/4/5 juga bisa dengan langkah yang sama.

**Belanja per gerbang:**

| Barang | Catatan |
|---|---|
| Raspberry Pi Zero 2 W | + heatsink kecil |
| microSD 32 GB *High Endurance* | tahan tulis-ulang terus-menerus |
| Layar HDMI 7" 1024×600 atau 10.1" 1280×800, sentuh kapasitif USB | kabel **mini-HDMI → HDMI** |
| USB hub OTG micro-USB **berdaya** (ada colokan listrik sendiri) | Pi Zero hanya punya 1 port USB |
| Adaptor LAN USB (opsional) | lebih stabil daripada Wi-Fi di pos gerbang |
| ESP32 DevKit + relay 2 kanal + loop detector / photo-eye | controller palang (`firmware/`) |
| Catu daya 5 V 4–5 A (atau step-down 12/24 V → 5 V 5 A dari panel palang) | Pi ±1 A, layar 10" ±2 A, reader & scanner ±1 A |
| UPS kecil / UPS HAT (disarankan) | mencegah kartu SD rusak saat listrik padam |

**Sambungan Pi ↔ ESP32 (tanpa USB):** aktifkan `#define HOST_UART` di `firmware/gate-controller/gate-controller.ino`, lalu:

| Pi Zero 2 W | ESP32 |
|---|---|
| pin 8 · GPIO14 TXD | GPIO13 (RX) |
| pin 10 · GPIO15 RXD | GPIO14 (TX) |
| pin 6 · GND | GND |

Keduanya 3,3 V, jadi bisa disambung langsung. Arduino Nano (5 V) disambung lewat USB hub dengan `--controller usb`.

**Pemasangan** (Raspberry Pi OS **Lite 64-bit**, isi Wi-Fi/SSH lewat Raspberry Pi Imager):

```bash
git clone https://github.com/aik-prog/getpark-web.git && cd getpark-web
# Pi gerbang masuk (layar 7")
sudo bash bridge/pi/setup-pi.sh --gate IN-1  --screen 1024x600 \
     --peer http://192.168.10.12:8080 --peer-token KUNCI-BERSAMA --member-secret KUNCI-QR
# Pi gerbang keluar (layar 10")
sudo bash bridge/pi/setup-pi.sh --gate OUT-1 --screen 1280x800 \
     --peer http://192.168.10.11:8080 --peer-token KUNCI-BERSAMA --member-secret KUNCI-QR
sudo reboot
```

Script ini memasang Node.js, Chromium, dan kiosk `cage`, lalu:
- membuat config gerbang dengan token acak,
- menjalankan bridge otomatis saat Pi menyala,
- login otomatis ke layar penuh,
- mengatur resolusi HDMI, mengaktifkan UART, dan mematikan Bluetooth,
- memasang zram (pengganti swap di kartu SD), watchdog (Pi restart sendiri bila hang), dan menyimpan log di RAM supaya kartu SD awet.

Tambahkan `--rotate 90` untuk layar tegak, atau `--demo` untuk mencoba tanpa alat. Beri IP tetap untuk setiap Pi di router (DHCP reservation).

- Ubah pengaturan layar: `/etc/getpark/kiosk.env` (`GATE`, `ROTATE`, `LITE`), lalu `sudo systemctl restart getty@tty1`.
- Perbarui program: `cd /opt/getpark && sudo -u getpark git pull && sudo systemctl restart getpark-bridge getty@tty1`.

**Mode ringan** (`lite=1`, otomatis di Pi): animasi hanya memakai transform/opacity, tanpa bayangan beranimasi. Ukuran 800×480, 1024×600, dan 1280×800 sudah dicek tampil penuh tanpa terpotong. Di Pi Zero 2 W (RAM 512 MB), Chromium butuh ±40–60 detik saat pertama menyala. Jika terasa berat di lokasi, naik ke Pi 3A+/4 tanpa mengubah apa pun.

## API ringkas

| Method | Path | Token | Isi |
|---|---|---|---|
| POST | `/api/lpr` | `lprToken` | plat dari kamera (JSON/XML), `?gate=` |
| POST | `/api/qris/paid` | `backend.apiKey` | `{ref, amount}` callback QRIS |
| POST | `/api/open` | `adminToken` | `{gate, reason}` buka manual |
| POST | `/api/help/clear` | `adminToken` | `{gate}` tutup layar bantuan |
| POST | `/api/members` | `adminToken` | daftar member (array) dari backend |
| POST | `/api/sim` | `adminToken` | simulasi (`"simulator": false` untuk mematikan di lokasi) |
| GET | `/api/state` | `adminToken` | status gerbang, sesi aktif, antrean sinkron |
| GET | `/health` | – | cek hidup + status peer |
| POST | `/api/peer` · GET `/api/peer/sessions` | `peerToken` | sinkron antar-Pi |
| WS | `/ws?gate=OUT-1` | – | layar gerbang |

Token dikirim sebagai `Authorization: Bearer <token>` atau `?token=`.

## Keamanan

- Jalankan di jaringan lokal gerbang (VLAN terpisah dari Wi-Fi tamu). Jangan buka port 8080 ke internet.
- Matikan `simulator` dan `member.acceptDemo` di lokasi asli. `acceptDemo` hanya untuk QR dari dashboard demo.
- QR member asli ditandatangani HMAC dengan `member.secret` dan berganti tiap 30 detik, jadi tangkapan layar tidak bisa dipakai ulang.
