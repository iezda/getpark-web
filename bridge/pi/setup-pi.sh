#!/usr/bin/env bash
# GetPark · pemasangan sekali jalan untuk Raspberry Pi Zero 2 W (juga Pi 3/4/5) + layar HDMI 7"/10".
# Jalankan di Raspberry Pi OS Lite 64-bit (Bookworm), dari folder repo hasil git clone:
#
#   sudo bash bridge/pi/setup-pi.sh --gate IN-1  --screen 1024x600 --peer http://192.168.10.12:8080 --peer-token RAHASIA
#   sudo bash bridge/pi/setup-pi.sh --gate OUT-1 --screen 1280x800 --peer http://192.168.10.11:8080 --peer-token RAHASIA
#
# Opsi:
#   --gate IN-1|OUT-1      nama gerbang (wajib)
#   --screen WxH           resolusi layar HDMI: 800x480 | 1024x600 (7") | 1280x800 (10.1")   (default: ikut layar)
#   --rotate 0|90|180|270  putar layar (layar dipasang tegak = 90 atau 270)
#   --controller uart|usb|sim   cara Pi bicara ke ESP32/Arduino palang (default uart = pin GPIO 14/15)
#   --peer URL             alamat bridge di Pi gerbang lain (boleh lebih dari satu)
#   --peer-token TEKS      kunci bersama antar-Pi (harus sama di semua Pi)
#   --member-secret TEKS   kunci QR member (harus sama di semua Pi)
#   --site "KITB Batang"   nama lokasi di layar
#   --demo                 mode coba: alat disimulasikan, panel simulasi aktif
set -euo pipefail

GATE=""; SCREEN=""; ROTATE=0; CTL=uart; SITE=""; DEMO=""; PEER_ARGS=(); EXTRA=()
while [ $# -gt 0 ]; do
  case "$1" in
    --gate) GATE="$2"; shift 2;;
    --screen) SCREEN="$2"; shift 2;;
    --rotate) ROTATE="$2"; shift 2;;
    --controller) CTL="$2"; shift 2;;
    --peer) PEER_ARGS+=(--peer "$2"); shift 2;;
    --peer-token|--member-secret|--backend|--backend-key) EXTRA+=("$1" "$2"); shift 2;;
    --site) SITE="$2"; shift 2;;
    --demo) DEMO=1; shift;;
    -h|--help) sed -n 2,20p "$0"; exit 0;;
    *) echo "Opsi tidak dikenal: $1"; exit 2;;
  esac
done
[ "$(id -u)" = 0 ] || { echo "Jalankan dengan sudo."; exit 1; }
[ -n "$GATE" ] || { echo "Wajib: --gate IN-1 atau --gate OUT-1"; exit 2; }
case "$ROTATE" in 0|90|180|270) ;; *) echo "--rotate harus 0, 90, 180 atau 270"; exit 2;; esac
case "$CTL" in uart|usb|sim) ;; *) echo "--controller harus uart, usb atau sim"; exit 2;; esac

ARCH="$(uname -m)"
if [ "$ARCH" = "armv6l" ]; then
  echo "Raspberry Pi Zero / Zero W generasi pertama (ARMv6) tidak cukup kuat untuk layar Chromium dan Node.js versi baru."
  echo "Pakai Raspberry Pi Zero 2 W (atau Pi 3/4/5)."; exit 1
fi
[ "$ARCH" = "aarch64" ] || echo "Peringatan: disarankan Raspberry Pi OS 64-bit (arsitektur sekarang: $ARCH)."

SRC="$(cd "$(dirname "$0")/../.." && pwd)"
DST=/opt/getpark
BOOT=/boot/firmware; [ -d "$BOOT" ] || BOOT=/boot
say() { printf '\n\033[1;34m== %s\033[0m\n' "$*"; }

say "1/8 Paket sistem"
apt-get update -y
BROWSER_PKG=chromium-browser; apt-cache show chromium-browser >/dev/null 2>&1 || BROWSER_PKG=chromium
DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
  nodejs "$BROWSER_PKG" cage wlr-randr curl ca-certificates zram-tools fonts-wqy-microhei fonts-noto-color-emoji git
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || { echo "Node.js $NODE_MAJOR terlalu lama, butuh 18+."; exit 1; }

say "2/8 User 'getpark' dan file program di $DST"
id getpark >/dev/null 2>&1 || useradd -m -s /bin/bash getpark
usermod -aG dialout,video,render,input,tty getpark
if [ "$SRC" != "$DST" ]; then mkdir -p "$DST"; cp -a "$SRC/." "$DST/"; fi
mkdir -p "$DST/bridge/data"
chown -R getpark:getpark "$DST"
chmod +x "$DST/bridge/pi/kiosk.sh"

say "3/8 Config gerbang $GATE"
ARGS=(--gate "$GATE" --controller "$CTL" "${PEER_ARGS[@]}" "${EXTRA[@]}")
[ -n "$SITE" ] && ARGS+=(--site "$SITE")
[ -n "$DEMO" ] && ARGS+=(--demo)
sudo -u getpark node "$DST/bridge/pi/make-config.js" "${ARGS[@]}" --out "$DST/bridge/config.json"
if [ ! -f "$DST/bridge/members.json" ]; then
  if [ -n "$DEMO" ]; then cp "$DST/bridge/members.example.json" "$DST/bridge/members.json"; else echo '[]' > "$DST/bridge/members.json"; fi
  chown getpark:getpark "$DST/bridge/members.json"
fi

say "4/8 Layanan bridge (jalan otomatis saat Pi menyala)"
sed -e 's#/opt/getpark/bridge#'"$DST"'/bridge#g' "$DST/bridge/systemd/getpark-bridge.service" > /etc/systemd/system/getpark-bridge.service
systemctl daemon-reload
systemctl enable --now getpark-bridge

say "5/8 Layar kiosk di HDMI (login otomatis tty1 → cage → Chromium)"
mkdir -p /etc/getpark
cat > /etc/getpark/kiosk.env <<EOF
GATE=$GATE
ROTATE=$ROTATE
LITE=1
EOF
mkdir -p /etc/systemd/system/getty@tty1.service.d
cat > /etc/systemd/system/getty@tty1.service.d/autologin.conf <<'EOF'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin getpark --noclear %I $TERM
EOF
PROFILE_LINE='[ "$(tty)" = /dev/tty1 ] && exec /opt/getpark/bridge/pi/kiosk.sh'
touch /home/getpark/.bash_profile
grep -qF "$PROFILE_LINE" /home/getpark/.bash_profile || echo "$PROFILE_LINE" >> /home/getpark/.bash_profile
chown getpark:getpark /home/getpark/.bash_profile
systemctl set-default multi-user.target >/dev/null

say "6/8 Resolusi layar & UART"
CMD="$BOOT/cmdline.txt"; CONF="$BOOT/config.txt"
cp -n "$CMD" "$CMD.getpark-backup" 2>/dev/null || true; cp -n "$CONF" "$CONF.getpark-backup" 2>/dev/null || true
CUR="$(head -n1 "$CMD")"
CUR="$(echo "$CUR" | sed -E 's/ ?video=HDMI-A-1:[^ ]*//g; s/ ?consoleblank=[0-9]+//g')"
[ -n "$SCREEN" ] && CUR="$CUR video=HDMI-A-1:${SCREEN}M@60D"
CUR="$CUR consoleblank=0"
if [ "$CTL" = uart ]; then CUR="$(echo "$CUR" | sed -E 's/ ?console=(serial0|ttyAMA0|ttyS0),[0-9]+//g')"; fi
echo "$CUR" > "$CMD"
add_conf() { grep -qxF "$1" "$CONF" || echo "$1" >> "$CONF"; }
if [ "$CTL" = uart ]; then
  add_conf "enable_uart=1"
  add_conf "dtoverlay=disable-bt"        # UART utama (PL011) dipakai untuk ESP32, Bluetooth dimatikan
  systemctl disable --now hciuart 2>/dev/null || true
  systemctl disable serial-getty@ttyAMA0.service serial-getty@serial0.service 2>/dev/null || true
fi

say "7/8 Tahan banting: zram, watchdog, log di RAM"
printf 'ALGO=zstd\nPERCENT=60\nPRIORITY=100\n' > /etc/default/zramswap
systemctl enable --now zramswap 2>/dev/null || true
systemctl disable --now dphys-swapfile 2>/dev/null || true     # swap di kartu SD bikin cepat aus
mkdir -p /etc/systemd/system.conf.d /etc/systemd/journald.conf.d
printf '[Manager]\nRuntimeWatchdogSec=15\nRebootWatchdogSec=2min\n' > /etc/systemd/system.conf.d/getpark-watchdog.conf
printf '[Journal]\nStorage=volatile\nRuntimeMaxUse=32M\n' > /etc/systemd/journald.conf.d/getpark.conf

say "8/8 Selesai"
IP="$(hostname -I | awk '{print $1}')"
cat <<EOF

  Gerbang        : $GATE   (layar ${SCREEN:-otomatis}, putar $ROTATE°)
  Panel operator : http://$IP:8080/        (token: lihat "adminToken" di $DST/bridge/config.json)
  Layar          : http://$IP:8080/display?gate=$GATE
  Kamera LPR     : http://$IP:8080/api/lpr?gate=$GATE&token=<lprToken>
  Cek            : systemctl status getpark-bridge · journalctl -u getpark-bridge -f

  Langkah berikut:
   1. Colok pemindai QR / reader e-money ke USB hub, lalu isi port-nya di config.json
      (lihat: ls -l /dev/serial/by-id/), kemudian: sudo systemctl restart getpark-bridge
   2. Pastikan peerToken dan member.secret sama di semua Pi.
   3. Reboot sekarang:  sudo reboot

EOF
