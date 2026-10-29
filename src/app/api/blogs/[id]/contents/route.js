import { handler, json, revalidateSite, toId } from '@/server/api';
import { createContent, listContents } from '@/server/blogs';

export const dynamic = 'force-dynamic';

// GET /api/blogs/:id/contents: the article's sections with their photos.
export const GET = handler(async ({ params }) => json(listContents(toId(params.id))));

// POST /api/blogs/:id/contents (multipart: content[...], content[content_photos_attributes][i][...])
export const POST = handler(async ({ request, params }) => {
  const content = await createContent(toId(params.id), await request.formData());
  revalidateSite();
  return json(content, 201);
});
