#!/usr/bin/env bash
# SpicyMeal ERP — install the latest version from GitHub. Run on the server:  sudo bash /opt/spicymeal/spicymeal-wms/deploy/update.sh
# Makes a backup first; the database and passwords are not touched.
set -euo pipefail
APP_USER=spicymeal
APP_DIR=/opt/spicymeal
DATA_DIR=/var/lib/spicymeal
if [ "$(id -u)" != 0 ]; then echo "Run as root:  sudo bash $0"; exit 1; fi

echo "== Backup before updating"
sudo -u "$APP_USER" -H env DB_FILE="$DATA_DIR/wms.db" BACKUP_DIR="$DATA_DIR/backups" \
  "$(command -v node)" --disable-warning=ExperimentalWarning "$APP_DIR/spicymeal-wms/scripts/backup.js"

echo "== Download the latest version"
BEFORE=$(git -C "$APP_DIR" rev-parse --short HEAD)
git -C "$APP_DIR" pull --ff-only
AFTER=$(git -C "$APP_DIR" rev-parse --short HEAD)
chmod -R u+rwX,go+rX,go-w "$APP_DIR"

echo "== Restart"
systemctl restart spicymeal
sleep 2
if systemctl is-active --quiet spicymeal; then
  echo "Done: $BEFORE -> $AFTER, running."
else
  echo "The service did not start. Details:  journalctl -u spicymeal -n 50"
  exit 1
fi
