'use strict';
// Temporary passwords: every account still on a shared default password gets its own random one,
// and must choose a new password at the next sign-in. The list is written next to the database
// (never to Git) so the owner can hand each person their password.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { hashPassword, verifyPassword } = require('./crypto');

const WEAK_DEFAULTS = ['1234', 'SpicyMeal@2026'];
const MIN_PASSWORD = 8;
// Passwords people often pick, refused when someone chooses a new password (compared without capitals).
const COMMON_PASSWORDS = ['12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', 'password', 'password1', 'password123',
  'qwerty123', 'qwertyuiop', 'iloveyou', 'admin123', 'abcd1234', 'welcome1', '1q2w3e4r'];

// Why a new password is not allowed, or null when it is fine.
function weakPassword(pw, username) {
  const p = String(pw).toLowerCase();
  const letters = p.replace(/[^a-z]/g, ''); // without digits, spaces and symbols
  if (WEAK_DEFAULTS.some((w) => w.toLowerCase() === p) || COMMON_PASSWORDS.includes(p) || COMMON_PASSWORDS.includes(p.replace(/[^a-z0-9]/g, ''))
    || letters === 'spicymeal' || /^(.)\1+$/.test(p)) return 'That password is too easy to guess';
  const u = String(username || '').toLowerCase(), uAlnum = u.replace(/[^a-z0-9]/g, '');
  if (u && (p === u || (uAlnum && (p.replace(/[^a-z0-9]/g, '') === uAlnum || letters === uAlnum)))) return 'Do not use your username as your password';
  return null;
}
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; // no 0/O, 1/l/I

function tempPassword() {
  const pick = () => ALPHABET[crypto.randomInt(ALPHABET.length)];
  return `${Array.from({ length: 4 }, pick).join('')}-${Array.from({ length: 4 }, pick).join('')}`;
}

const isWeakDefault = (hash) => WEAK_DEFAULTS.some((pw) => verifyPassword(pw, hash));

// usernames: null = every active account still on a default password; ['*'] = every active account.
function issueTempPasswords(db, usernames = null) {
  const users = db.prepare(`SELECT u.id, u.name, u.email, u.role, u.password_hash, b.branch_name FROM users u
    LEFT JOIN branches b ON b.id=u.branch_id WHERE u.active=1 ORDER BY u.role, u.name`).all()
    .filter((u) => (usernames === null ? isWeakDefault(u.password_hash) : usernames.includes('*') || usernames.includes(u.email)));
  const set = db.prepare('UPDATE users SET password_hash=?, must_change_password=1, login_failures=0, login_failed_since=NULL, locked_until=NULL WHERE id=?'); // a reset also unlocks
  const out = users.map((u) => { const password = tempPassword(); set.run(hashPassword(password), u.id); return { name: u.name, username: u.email, role: u.role, branch: u.branch_name, password }; });
  if (out.length) db.prepare('DELETE FROM sessions WHERE user_id IN (' + out.map(() => '?').join(',') + ')').run(...users.map((u) => u.id));
  return out;
}

function writePasswordSheet(dir, list) {
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const w = Math.max(8, ...list.map((x) => x.username.length));
  const lines = [
    `SpicyMeal ERP — temporary passwords (created ${stamp})`,
    'Give each person their own line. They must choose a new password the first time they sign in.',
    'Delete this file once everyone has signed in.', '',
    `${'Username'.padEnd(w)}  Temporary password  Name`,
    ...list.map((x) => `${x.username.padEnd(w)}  ${x.password.padEnd(18)}  ${x.name}${x.branch ? ` (${x.branch})` : ''}`), '',
  ];
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'new-passwords.txt');
  fs.appendFileSync(file, lines.join('\n') + '\n', { mode: 0o600 });
  try { fs.chmodSync(file, 0o600); } catch { /* not supported on this file system */ }
  return file;
}

module.exports = { issueTempPasswords, writePasswordSheet, tempPassword, isWeakDefault, weakPassword, WEAK_DEFAULTS, MIN_PASSWORD };
