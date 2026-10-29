import { handler, json } from '@/server/api';
import { createUser, listUsers } from '@/server/users';

export const dynamic = 'force-dynamic';

// Managing accounts is limited to super admins.
export const GET = handler(async () => json(listUsers()), { superAdmin: true });

// POST /api/users { name, email, password, role: 'admin' | 'super_admin' }
export const POST = handler(async ({ request }) => json(createUser(await request.json()), 201), { superAdmin: true });
