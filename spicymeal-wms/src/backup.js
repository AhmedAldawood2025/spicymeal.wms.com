'use strict';
// Daily backup: a complete copy of the database (SQLite VACUUM INTO, safe while the app runs),
// one file per Riyadh calendar day, keeping the newest KEEP files.
const fs = require('node:fs');
const path = require('node:path');

const KEEP = 30;
const riyadhDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

function backupNow(db, dir, { force = false } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `wms-${riyadhDay()}.db`);
  if (fs.existsSync(file)) {
    if (!force) return null;
    fs.unlinkSync(file);
  }
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const old = fs.readdirSync(dir).filter((f) => /^wms-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().reverse().slice(KEEP);
  for (const f of old) fs.unlinkSync(path.join(dir, f));
  return file;
}

module.exports = { backupNow, KEEP };
