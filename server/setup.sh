#!/bin/bash
# הקמת טלפון אנדרואיד מרוחק על שרת לינוקס (אובונטו 22.04 או 24.04, עדיף מעבד ARM64)
# הפעלה:  curl -fsSL https://raw.githubusercontent.com/Xnet2/apx/main/server/setup.sh | sudo bash -s -- <סיסמה>
set -euo pipefail
PASS="${1:-}"
if [ -z "$PASS" ]; then echo "צריך לכתוב סיסמה אחרי הפקודה"; exit 1; fi
if [ "$(id -u)" != 0 ]; then echo "צריך להריץ עם sudo"; exit 1; fi

echo "== מתקין רכיבים =="
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q docker.io git curl ufw "linux-modules-extra-$(uname -r)" || apt-get install -y -q docker.io git curl ufw
systemctl enable --now docker

echo "== מפעיל את מנגנון התקשורת של אנדרואיד בליבת המערכת =="
modprobe binder_linux devices="binder,hwbinder,vndbinder"
echo 'binder_linux' > /etc/modules-load.d/redroid.conf
echo 'options binder_linux devices="binder,hwbinder,vndbinder"' > /etc/modprobe.d/redroid.conf

echo "== חומת אש: רק כניסה מרחוק (22) ואתר (80, 443) =="
ufw allow 22/tcp; ufw allow 80/tcp; ufw allow 443/tcp; ufw --force enable

echo "== מפעיל את הטלפון (אנדרואיד 12) =="
docker rm -f android >/dev/null 2>&1 || true
docker run -d --privileged --restart unless-stopped --name android \
  -v /opt/android-data:/data -p 127.0.0.1:5555:5555 \
  redroid/redroid:12.0.0_64only-latest \
  androidboot.redroid_width=720 androidboot.redroid_height=1440 androidboot.redroid_dpi=320 androidboot.redroid_gpu_mode=guest

echo "== בונה את שירות הצגת המסך והלוח =="
rm -rf /opt/apx-src && git clone --depth 1 https://github.com/Xnet2/apx.git /opt/apx-src
docker build -t apx-gesher /opt/apx-src/server
docker rm -f gesher >/dev/null 2>&1 || true
docker run -d --restart unless-stopped --name gesher --network host -v /opt/apx-panel:/data apx-gesher

echo "== כתובת מאובטחת (HTTPS) וסיסמה =="
IP=$(curl -fsS https://api.ipify.org)
DOMAIN="$(echo "$IP" | tr . -).sslip.io"
HASH=$(docker run --rm caddy:2 caddy hash-password --plaintext "$PASS")
mkdir -p /opt/caddy
cat > /opt/caddy/Caddyfile <<CADDY
$DOMAIN {
  basic_auth {
    user $HASH
  }
  handle /apx/* {
    reverse_proxy 127.0.0.1:8001
  }
  handle {
    reverse_proxy 127.0.0.1:8000
  }
}
CADDY
docker rm -f caddy >/dev/null 2>&1 || true
docker run -d --restart unless-stopped --name caddy --network host \
  -v /opt/caddy/Caddyfile:/etc/caddy/Caddyfile -v /opt/caddy/data:/data caddy:2

echo
echo "=============================================="
echo " מוכן. כתובת הטלפון:  https://$DOMAIN/apx/"
echo " שם משתמש: user   סיסמה: מה שכתבת"
echo " את הכתובת מדביקים באתר, בכרטיס \"טלפון מרוחק\"."
echo "=============================================="
