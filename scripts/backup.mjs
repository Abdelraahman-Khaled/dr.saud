// Saves a backup of the dashboard data (database + uploaded images) to backups/backup-<date>.tar.gz.
//   npm run backup
// Restore on any server: stop the site, then extract into the storage folder and start it again:
//   mkdir -p storage && tar -xzf backups/backup-<date>.tar.gz -C storage
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { backupFileName, createBackup } from '../src/server/backup.mjs';

const dataDir = path.resolve(process.env.DATA_DIR || 'storage');
const databaseFile = path.join(dataDir, 'database.sqlite');
if (!fs.existsSync(databaseFile)) {
  console.error(`No database at ${databaseFile} (it is created the first time the site runs).`);
  process.exit(1);
}

const db = new Database(databaseFile, { readonly: true });
const archive = await createBackup(db, dataDir);
db.close();

const outDir = path.resolve(process.argv[2] || 'backups');
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, backupFileName());
fs.writeFileSync(file, archive);
console.log(`Backup saved: ${file} (${(archive.length / 1024 / 1024).toFixed(2)} MB)`);
