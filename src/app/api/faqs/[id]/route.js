import { handler, json, revalidateSite, toId } from '@/server/api';
import { deleteFaq, updateFaq } from '@/server/faqs';

export const dynamic = 'force-dynamic';

export const PUT = handler(async ({ request, params }) => {
  const faq = updateFaq(toId(params.id), await request.formData());
  revalidateSite();
  return json(faq);
});

export const DELETE = handler(async ({ params }) => {
  deleteFaq(toId(params.id));
  revalidateSite();
  return json({ ok: true });
});
