import { handler, json, revalidateSite } from '@/server/api';
import { createFaq, listFaqs } from '@/server/faqs';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => json(listFaqs()));

// POST /api/faqs (multipart: faq[question_ar], faq[answer_ar], ..., faq[show_on_home], faq[position])
export const POST = handler(async ({ request }) => {
  const faq = createFaq(await request.formData());
  revalidateSite();
  return json(faq, 201);
});
