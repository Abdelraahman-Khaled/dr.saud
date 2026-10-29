// Builds a .tar.gz backup of the storage folder: a consistent copy of database.sqlite (made with
// SQLite's online backup, safe while the site is running) plus every file under uploads/.
// Used by the dashboard's "Download backup" button and by `npm run backup`.
//
// Restore: stop the site, extract the archive into the storage folder (DATA_DIR), start the site.
//   mkdir -p storage && tar -xzf backup-2026-10-29.tar.gz -C storage
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

// --- a minimal ustar writer (no extra dependency) ---

function header(name, size, mtime) {
  const block = Buffer.alloc(512);
  let prefix = '';
  if (Buffer.byteLength(name) > 100) {
    const cut = name.lastIndexOf('/', 154);
    prefix = name.slice(0, cut);
    name = name.slice(cut + 1);
  }
  const write = (value, offset, length) => block.write(value, offset, length, 'utf8');
  const octal = (value, length) => value.toString(8).padStart(length - 1, '0') + '\0';
  write(name, 0, 100);
  write(octal(0o644, 8), 100, 8);
  write(octal(0, 8), 108, 8);
  write(octal(0, 8), 116, 8);
  write(octal(size, 12), 124, 12);
  write(octal(Math.floor(mtime / 1000), 12), 136, 12);
  write('        ', 148, 8);
  write('0', 156, 1);
  write('ustar\0', 257, 6);
  write('00', 263, 2);
  write(prefix, 345, 155);
  let sum = 0;
  for (const byte of block) sum += byte;
  write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return block;
}

function* walk(dir, base = '') {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const relative = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) yield* walk(full, relative);
    else if (entry.isFile()) yield { full, relative };
  }
}

// Returns the backup as a gzip Buffer. `db` is an open better-sqlite3 connection.
export async function createBackup(db, dataDir) {
  const temp = path.join(os.tmpdir(), `dr-saud-db-${process.pid}-${Date.now()}.sqlite`);
  await db.backup(temp);
  try {
    const files = [{ full: temp, relative: 'database.sqlite' }];
    for (const file of walk(path.join(dataDir, 'uploads'), 'uploads')) files.push(file);

    const chunks = [];
    for (const { full, relative } of files) {
      const content = fs.readFileSync(/*turbopackIgnore: true*/ full);
      chunks.push(header(relative, content.length, fs.statSync(/*turbopackIgnore: true*/ full).mtimeMs), content);
      const padding = (512 - (content.length % 512)) % 512;
      if (padding) chunks.push(Buffer.alloc(padding));
    }
    chunks.push(Buffer.alloc(1024));
    return zlib.gzipSync(Buffer.concat(chunks));
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

export const backupFileName = () => `backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.tar.gz`;
