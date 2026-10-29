import { handler, json, revalidateSite, toId } from '@/server/api';
import { deleteContent, updateContent } from '@/server/blogs';

export const dynamic = 'force-dynamic';

export const PUT = handler(async ({ request, params }) => {
  const content = await updateContent(toId(params.id), toId(params.contentId), await request.formData());
  revalidateSite();
  return json(content);
});

export const DELETE = handler(async ({ params }) => {
  deleteContent(toId(params.id), toId(params.contentId));
  revalidateSite();
  return json({ ok: true });
});
