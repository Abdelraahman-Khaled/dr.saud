import { handler, json, revalidateSite, toId } from '@/server/api';
import { deleteBlog, findBlog, serializeBlog, updateBlog } from '@/server/blogs';

export const dynamic = 'force-dynamic';

export const GET = handler(async ({ params }) => json(serializeBlog(findBlog(toId(params.id)))));

export const PUT = handler(async ({ request, params }) => {
  const blog = await updateBlog(toId(params.id), await request.formData());
  revalidateSite();
  return json(blog);
});

export const DELETE = handler(async ({ params }) => {
  deleteBlog(toId(params.id));
  revalidateSite();
  return json({ ok: true });
});
