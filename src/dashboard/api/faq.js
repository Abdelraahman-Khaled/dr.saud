import axiosInstance from './axiosInstance';

// Same API as the Dr. AlMunifi dashboard (/faqs), plus for this site: where the question is shown
// (FAQ page and/or home page) and its order.

const mapRawToFAQ = (item) => ({
  id: item.id,
  questionEn: item.question_en || '',
  questionAr: item.question_ar || '',
  answerEn: item.answer_en || '',
  answerAr: item.answer_ar || '',
  isPublished: !!item.is_published,
  showOnFaq: !!item.show_on_faq,
  showOnHome: !!item.show_on_home,
  position: item.position ?? 0,
  createdAt: item.created_at,
});

const toFormData = (data) => {
  const formData = new FormData();
  formData.append('faq[question_en]', data.questionEn || '');
  formData.append('faq[question_ar]', data.questionAr || '');
  formData.append('faq[answer_en]', data.answerEn || '');
  formData.append('faq[answer_ar]', data.answerAr || '');
  formData.append('faq[is_published]', data.isPublished ? 'true' : 'false');
  formData.append('faq[show_on_faq]', data.showOnFaq ? 'true' : 'false');
  formData.append('faq[show_on_home]', data.showOnHome ? 'true' : 'false');
  if (data.position !== undefined && data.position !== null && data.position !== '') {
    formData.append('faq[position]', String(data.position));
  }
  return formData;
};

// FormData must go out as multipart (the instance default is JSON, which axios would convert it to).
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

export const getAllFAQs = async () => (await axiosInstance.get('/faqs')).data.map(mapRawToFAQ);

export const createFAQ = async (data) => mapRawToFAQ((await axiosInstance.post('/faqs', toFormData(data), multipart)).data);

export const updateFAQ = async (id, data) => mapRawToFAQ((await axiosInstance.put(`/faqs/${id}`, toFormData(data), multipart)).data);

export const deleteFAQ = async (id) => (await axiosInstance.delete(`/faqs/${id}`)).data;
