import { handler, json, revalidateSite } from '@/server/api';
import { createBlog, listBlogs } from '@/server/blogs';

export const dynamic = 'force-dynamic';

// GET /api/blogs: every article, drafts included.
export const GET = handler(async () => json(listBlogs()));

// POST /api/blogs (multipart: blog[...], blog[blog_photos_attributes][i][...])
export const POST = handler(async ({ request }) => {
  const blog = await createBlog(await request.formData());
  revalidateSite();
  return json(blog, 201);
});
