# GetPark — Smart Parking Web

Website and demo dashboard for **GetPark**, a ticketless parking system: ANPR plate recognition, QRIS, e-money cards (Mandiri, BCA Flazz, BRI Brizzi, BNI TapCash, JakCard), dynamic member QR, and a real-time dashboard.

Live: https://getpark-web.vercel.app

## Contents

| Page | Hash URL | Contents |
|---|---|---|
| Landing page | `#home` | Animated gate hero, how it works, features, payment methods, live operations panel, FAQ, WhatsApp/email contact |
| Login | `#login` | Demo login (any email + password ≥ 6 characters, or "Masuk sebagai demo") |
| Overview | `#dashboard` | Vehicle KPIs, hourly traffic, vehicle mix, zone occupancy |
| Vehicle analytics | `#dash-ana` | By vehicle type, daily / weekly / monthly |
| Revenue | `#dash-pay` | Payment analytics per channel, shift report, peak hours |
| Live cameras | `#dash-cam` | 6-camera grid (gates, parking area, illegal-parking aisle), click to enlarge |
| Vehicle history | `#dash-log` | Log + ANPR; click a row for vehicle detail, captures and visit history |
| Help & incidents | `#dash-help` | Terminal help-button calls and device anomalies |
| Gates & members | `#dash-gate` | QR member scan simulation, gate control, alerts |
| Settings | `#dash-set` | Personalisation, contact, devices (RTSP, readers, QR scanners, ping), backend & API, payments |

Three languages (Indonesian, English, Chinese) and light/dark themes.

## Folder structure

```
index.html              HTML markup for every page
assets/
  favicon.svg
  css/                  stylesheets, loaded in number order
    01-base.css         colour variables, typography, buttons
    02-landing.css      landing: hero, how it works, features
    03-dashboard-widgets.css
    04-landing-sections.css
    05-login.css
    06-dashboard.css    layout, sidebar, cameras, vehicle detail
    07-theme.css        dashboard colours
    08-settings.css
    09-contact.css
    10-qr-member.css
  js/                   scripts, loaded in number order
    00-core.js          helpers, animation-library detection, smooth scrolling
    01-i18n.js          ID / EN / 中文 copy
    02-icons-theme.js   icons, light/dark theme
    03-data.js          simulated vehicle & transaction data
    04-app.js           routing, landing, hero animation, login
    05-dashboard.js     KPIs, charts, log, gates
    06-analytics.js     vehicle & payment analytics
    07-pages.js         page navigation, sidebar
    08-cameras.js       CCTV simulation (gates, parking area, illegal parking)
    09-vehicle.js       vehicle detail & history
    10-settings.js      settings, devices, contact (default config: defCfg)
    11-qr-member.js     member QR
    12-help.js          incidents & notifications
    99-main.js          extra effects + app start-up
vercel.json             Vercel configuration (cache, clean URLs)
```

The JS files share global variables, so **their load order in `index.html` must not change**.

## Libraries (CDN, no install needed)

GSAP + ScrollTrigger, Lenis, Motion, anime.js and qrcode-generator. If a library fails to load, the page still works without that effect.

## Running locally

Open `index.html` directly in a browser, or run a small server:

```bash
npx serve .
```

## Deploy

The project is static, so there is no build step.
- **Vercel:** Framework Preset `Other`, Root Directory `./`, leave the Build Command empty.
- **Auto-deploy:** every push to `main` runs `.github/workflows/deploy-vercel.yml` (GitHub Actions + Vercel CLI). It requires a `VERCEL_TOKEN` repository secret (Settings → Secrets and variables → Actions). It can also be run manually from the Actions tab → *Deploy ke Vercel* → *Run workflow*.

## Things to change for production

- **Default contact** (WhatsApp, email, service hours): `defCfg().contact` in `assets/js/10-settings.js`. It can also be changed from Settings → Personalisation.
- **Login** is still a demo. Connect it to your backend's authentication.
- **Dashboard data, cameras and ping** are simulated. Connect them to GetPark Edge and the backend (REST/WebSocket/MQTT).
- **Settings** are stored in the browser's `localStorage`. Do not enter real API keys before they are moved to the backend.

## Identitas brand

Panduan lengkap: **`/brand`** (`brand.html`). Semua halaman memakai token yang sama di `assets/css/00-brand.css`.

| Elemen | Nilai |
|---|---|
| Ikon | P biru + titik kuning (sensor) + strip palang — `assets/brand/*.svg` |
| Warna utama | Blue `#1450FF`, Navy `#071D6B`, Kuning palang `#FFC21A` |
| Status | OK `#12B76A`, Tunggu `#F59E0B`, Gagal `#F04438` |
| Huruf | Plus Jakarta Sans (teks), JetBrains Mono (plat, jam, ID), Noto Sans SC (中文) |
| Motif | Strip palang 135°, garis pindai kuning, chip plat nomor |

## Layar mesin (`/display`)

Halaman kiosk untuk layar HDMI / tablet Android di gerbang. Buka di browser mode layar penuh:

```
https://getpark-web.vercel.app/display?gate=OUT-1&site=KITB%20Batang&lang=id
https://getpark-web.vercel.app/display?gate=IN-1            # gerbang masuk
```

Parameter: `gate`, `mode` (`entry`/`exit`, otomatis dari nama gate), `lang` (`id`/`en`/`zh`), `site`, `theme=light`, `idle` (detik kembali ke layar awal), `cursor=1`, `ws` (alamat WebSocket software mesin). Tanpa `ws` halaman berjalan dalam **mode demo** (tombol 1–9 pindah layar, F layar penuh, L ganti bahasa).

Software mesin mengirim event JSON lewat WebSocket, `window.postMessage`, atau `window.GetParkDisplay.show(obj)`:

```json
{"state":"detect"}
{"state":"plate","plate":"G 1784 KT","vehicle":"car","confidence":98.6,"member":"CV Maju Jaya"}
{"state":"entry_ok","plate":"G 1784 KT","entryTime":"2026-12-01T08:12:00+07:00"}
{"state":"fee","plate":"G 1784 KT","vehicle":"car","duration":134,"fee":11000,"qris":"000201...","timeout":90}
{"state":"processing","method":"e-Money Mandiri"}
{"state":"paid","fee":11000,"method":"e-Money Mandiri","balance":248500}
{"state":"fail","reason":"bal"}          // bal | read | exp | net | teks bebas
{"state":"help"}
{"state":"idle"}
{"type":"status","online":false}         // tampilkan banner mode lokal
{"type":"config","lang":"en"}
```

`vehicle`: `car` | `moto` | `truck` | `bus`. `duration` dalam menit, `fee` dalam rupiah. Layar `entry_ok`, `paid`, `fail`, `help` kembali ke `idle` otomatis (atur dengan `holdSeconds`).

Android: pakai aplikasi kiosk browser (mis. Fully Kiosk Browser) atau Chrome → "Add to Home screen". PC/mini PC: `chromium --kiosk --noerrdialogs "https://getpark-web.vercel.app/display?gate=OUT-1&ws=ws://127.0.0.1:8080"`.

## Bridge gerbang (`bridge/`) & firmware (`firmware/`)

Program penghubung di mini PC gerbang: kamera LPR, controller palang (Arduino/ESP32), reader e-money, pemindai QR, QRIS, dan layar `/display`. Coba tanpa alat:

```bash
cd bridge && cp config.example.json config.json && cp members.example.json members.json
node getpark-bridge.js config.json      # panel: http://localhost:8080/  · layar: /display?gate=OUT-1
node test/flow.test.js                  # 12 tes alur masuk/keluar/bayar
```

Panduan pemasangan lengkap, termasuk **Raspberry Pi Zero 2 W + layar 7"/10" (satu Pi per gerbang)**: [`bridge/README.md`](bridge/README.md). Firmware controller palang: [`firmware/gate-controller/gate-controller.ino`](firmware/gate-controller/gate-controller.ino). Kedua folder ini tidak ikut ter-deploy ke Vercel (`.vercelignore`).
