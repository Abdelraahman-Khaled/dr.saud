import { CATEGORIES, getCategory } from '@/lib/blog-options';
import axiosInstance from './axiosInstance';

// Port of the Dr. AlMunifi dashboard's src/api/blog.ts: same endpoints, same Rails-style FormData
// keys and the same snake_case -> camelCase mappers, talking to this site's own API (src/app/api).
// Extra fields for this site: procedure (related procedure), source link and source name.

export { CATEGORIES };

export const getCategoryName = (id, lang = 'en') => {
  const category = getCategory(id);
  return lang === 'ar' ? category.nameAr : category.nameEn;
};

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

// --- Mapper Logic ---
const mapRawToBlog = (raw) => {
  const photoAr = raw.photos?.find((p) => p.is_arabic);
  const photoEn = raw.photos?.find((p) => !p.is_arabic);

  return {
    id: raw?.id?.toString() || '',
    image: photoEn?.url || photoAr?.url || '',
    imageAr: photoAr?.url || '',
    imageArId: photoAr?.id,
    imageEn: photoEn?.url || '',
    imageEnId: photoEn?.id,
    imageAltEn: photoEn?.alt || '',
    imageAltAr: photoAr?.alt || '',
    titleEn: raw.title_en || '',
    titleAr: raw.title_ar || '',
    descriptionEn: raw.description_en || '',
    descriptionAr: raw.description_ar || '',
    itemTitleEn: raw.meta_title_en || '',
    itemDescriptionEn: raw.meta_description_en || '',
    itemTitleAr: raw.meta_title_ar || '',
    itemDescriptionAr: raw.meta_description_ar || '',
    category: raw.category,
    slug: raw.slug || '',
    slugAr: raw.slug_ar || '',
    procedureSlug: raw.procedure_slug || '',
    sourceUrl: raw.source_url || '',
    sourceNameAr: raw.source_name_ar || '',
    sourceNameEn: raw.source_name_en || '',
    link: raw.slug_ar ? `/ar/articles/${raw.slug_ar}/` : '',
    isPublished: !!raw.is_published,
    blocks: [],
    gallery: [],
    createdAt: raw.created_at || '',
  };
};

const blogFormData = (data, { isCreate }) => {
  const formData = new FormData();

  // Arabic Photo (Index 0)
  if (data.photoFileAr || data.imageAltAr !== undefined || data.imageArId) {
    if (data.imageArId) formData.append('blog[blog_photos_attributes][0][id]', data.imageArId.toString());
    if (data.photoFileAr) formData.append('blog[blog_photos_attributes][0][photo]', data.photoFileAr);
    formData.append('blog[blog_photos_attributes][0][alt_ar]', data.imageAltAr || '');
    formData.append('blog[blog_photos_attributes][0][is_arabic]', '1');
  }

  // English Photo (Index 1)
  if (data.photoFileEn || data.imageAltEn !== undefined || data.imageEnId) {
    if (data.imageEnId) formData.append('blog[blog_photos_attributes][1][id]', data.imageEnId.toString());
    if (data.photoFileEn) formData.append('blog[blog_photos_attributes][1][photo]', data.photoFileEn);
    formData.append('blog[blog_photos_attributes][1][alt_en]', data.imageAltEn || '');
    formData.append('blog[blog_photos_attributes][1][is_arabic]', '0');
  }

  // Every text field is sent (even when empty) so a field can also be cleared.
  const fields = {
    title_ar: data.titleAr,
    title_en: data.titleEn,
    description_ar: data.descriptionAr,
    description_en: data.descriptionEn,
    meta_title_ar: data.itemTitleAr,
    meta_title_en: data.itemTitleEn,
    meta_description_ar: data.itemDescriptionAr,
    meta_description_en: data.itemDescriptionEn,
    slug: data.slug,
    slug_ar: data.slugAr,
    procedure_slug: data.procedureSlug,
    source_url: data.sourceUrl,
    source_name_ar: data.sourceNameAr,
    source_name_en: data.sourceNameEn,
  };
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) formData.append(`blog[${key}]`, value ?? '');
  }
  if (data.category !== undefined) formData.append('blog[category]', String(data.category));
  if (isCreate || data.isPublished !== undefined) formData.append('blog[is_published]', data.isPublished ? '1' : '0');
  return formData;
};

// --- API Methods ---

/** GET /blogs */
export const getAllBlogs = async () => (await axiosInstance.get('/blogs')).data.map(mapRawToBlog);

/** GET /blogs/:id */
export const getBlogById = async (id) => mapRawToBlog((await axiosInstance.get(`/blogs/${id}`)).data);

/** GET /blogs/:id/contents -> { blocks, gallery } */
export const getBlogContents = async (blogId) => {
  const response = await axiosInstance.get(`/blogs/${blogId}/contents`);

  const blocks = response.data.map((raw) => ({
    id: raw.id.toString(),
    contentEn: '',
    contentHtmlEn: raw.content_en || '',
    contentAr: '',
    contentHtmlAr: raw.content_ar || '',
  }));

  const gallery = [];
  response.data.forEach((raw) => {
    (raw.photos || []).forEach((photo) => {
      if (photo && photo.url) {
        gallery.push({
          id: photo.cp_id ? photo.cp_id.toString() : photo.url,
          url: photo.url,
          name: photo.url.split('/').pop() || 'image.webp',
          altEn: photo.alt_en || '',
          altAr: photo.alt_ar || '',
          relatedBlockId: raw.id.toString(),
        });
      }
    });
  });

  return { blocks, gallery };
};

/** POST /blogs/:id/contents */
export const saveBlogContents = async (blogId, formData) => {
  await axiosInstance.post(`/blogs/${blogId}/contents`, formData, multipart);
};

/** PUT /blogs/:blog_id/contents/:id */
export const updateBlogContent = async (blogId, contentId, formData) => {
  await axiosInstance.put(`/blogs/${blogId}/contents/${contentId}`, formData, multipart);
};

/** DELETE /blogs/:blog_id/contents/:id */
export const deleteBlogContent = async (blogId, contentId) => {
  await axiosInstance.delete(`/blogs/${blogId}/contents/${contentId}`);
};

/** POST /blogs */
export const createBlog = async (data) =>
  mapRawToBlog((await axiosInstance.post('/blogs', blogFormData(data, { isCreate: true }), multipart)).data);

/** PUT /blogs/:id */
export const updateBlog = async (id, data) =>
  mapRawToBlog((await axiosInstance.put(`/blogs/${id}`, blogFormData(data, { isCreate: false }), multipart)).data);

/** DELETE /blogs/:id */
export const deleteBlog = async (id) => {
  await axiosInstance.delete(`/blogs/${id}`);
};
