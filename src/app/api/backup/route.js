import { handler } from '@/server/api';
import { createBackup, backupFileName } from '@/server/backup.mjs';
import { dataDir, getDb } from '@/server/db';

export const dynamic = 'force-dynamic';

// GET /api/backup: downloads the database and the uploaded images as one .tar.gz file.
export const GET = handler(async () => {
  const archive = await createBackup(getDb(), dataDir);
  return new Response(archive, {
    headers: {
      'Content-Type': 'application/gzip',
      'Content-Disposition': `attachment; filename="${backupFileName()}"`,
      'Cache-Control': 'no-store',
    },
  });
});
