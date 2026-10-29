import { handler, json } from '@/server/api';

export const dynamic = 'force-dynamic';

export const GET = handler(async ({ user }) => json(user));
