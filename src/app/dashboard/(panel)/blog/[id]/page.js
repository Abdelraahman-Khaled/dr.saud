import BlogDetails from '@/dashboard/pages/BlogDetails';

export const metadata = { title: 'Edit Blog Content' };

export default async function BlogDetailsPage({ params }) {
  const { id } = await params;
  return <BlogDetails id={id} />;
}
