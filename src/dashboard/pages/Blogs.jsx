'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import PageBreadcrumb from '../components/PageBreadcrumb';
import Spinner from '../components/Spinner';
import { errorMessage } from '../api/axiosInstance';
import { CATEGORIES, createBlog, deleteBlog, getAllBlogs, getCategoryName, updateBlog } from '../api/blog';
import { PROCEDURE_OPTIONS, slugify } from '@/lib/blog-options';

// Port of the Dr. AlMunifi dashboard's Blogs page: the list of articles and the create/edit modal
// for an article's "meta" (titles, slugs, category, covers, SEO). Sections are edited on /blog/:id.

const EMPTY_FORM = {
  formImageAr: '',
  formImageArId: null,
  photoFileAr: null,
  formImageEn: '',
  formImageEnId: null,
  photoFileEn: null,
  formCategory: CATEGORIES[0].id,
  formSlug: '',
  formSlugAr: '',
  formProcedureSlug: '',
  formSourceUrl: '',
  formSourceNameEn: '',
  formSourceNameAr: '',

  formTitleEn: '',
  formDescriptionEn: '',
  formImageAltEn: '',
  formItemTitleEn: '',
  formItemDescriptionEn: '',

  formTitleAr: '',
  formDescriptionAr: '',
  formImageAltAr: '',
  formItemTitleAr: '',
  formItemDescriptionAr: '',
  formIsPublished: false,
};

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white';
const labelClass = 'mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300';
const fileClass =
  'block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100';

const ImagePlaceholder = () => (
  <div className="flex h-full items-center justify-center text-gray-400">
    <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  </div>
);

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewLanguage, setViewLanguage] = useState('ar');
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const loadBlogs = async () => {
    try {
      setBlogs(await getAllBlogs());
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load blogs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllBlogs()
      .then(setBlogs)
      .catch((error) => toast.error(errorMessage(error, 'Failed to load blogs.')))
      .finally(() => setLoading(false));
  }, []);

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const handleInputChange = (e) => setField(e.target.name, e.target.value);

  const handleFileChange = (e, lang) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setField(lang === 'ar' ? 'photoFileAr' : 'photoFileEn', file);
    const reader = new FileReader();
    reader.onloadend = () => setField(lang === 'ar' ? 'formImageAr' : 'formImageEn', reader.result);
    reader.readAsDataURL(file);
  };

  // Suggests a slug from the title while the slug field is still empty.
  const handleTitleBlur = (lang) => {
    if (lang === 'en' && !form.formSlug && form.formTitleEn) setField('formSlug', slugify(form.formTitleEn));
    if (lang === 'ar' && !form.formSlugAr && form.formTitleAr) setField('formSlugAr', slugify(form.formTitleAr));
  };

  const openModal = (blog) => {
    if (blog) {
      setEditingId(blog.id);
      setForm({
        formImageAr: blog.imageAr || '',
        formImageArId: blog.imageArId || null,
        formImageEn: blog.imageEn || '',
        formImageEnId: blog.imageEnId || null,
        photoFileAr: null,
        photoFileEn: null,
        formCategory: blog.category,
        formSlug: blog.slug || '',
        formSlugAr: blog.slugAr || '',
        formProcedureSlug: blog.procedureSlug || '',
        formSourceUrl: blog.sourceUrl || '',
        formSourceNameEn: blog.sourceNameEn || '',
        formSourceNameAr: blog.sourceNameAr || '',

        formTitleEn: blog.titleEn,
        formDescriptionEn: blog.descriptionEn || '',
        formImageAltEn: blog.imageAltEn,
        formItemTitleEn: blog.itemTitleEn || '',
        formItemDescriptionEn: blog.itemDescriptionEn || '',

        formTitleAr: blog.titleAr,
        formDescriptionAr: blog.descriptionAr || '',
        formImageAltAr: blog.imageAltAr,
        formItemTitleAr: blog.itemTitleAr || '',
        formItemDescriptionAr: blog.itemDescriptionAr || '',
        formIsPublished: blog.isPublished,
      });
    } else {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const blogData = {
      photoFileAr: form.photoFileAr || undefined,
      photoFileEn: form.photoFileEn || undefined,
      imageArId: form.formImageArId || undefined,
      imageEnId: form.formImageEnId || undefined,
      category: form.formCategory,
      slug: form.formSlug,
      slugAr: form.formSlugAr,
      procedureSlug: form.formProcedureSlug,
      sourceUrl: form.formSourceUrl,
      sourceNameEn: form.formSourceNameEn,
      sourceNameAr: form.formSourceNameAr,
      titleEn: form.formTitleEn,
      descriptionEn: form.formDescriptionEn,
      imageAltEn: form.formImageAltEn,
      itemTitleEn: form.formItemTitleEn,
      itemDescriptionEn: form.formItemDescriptionEn,
      titleAr: form.formTitleAr,
      descriptionAr: form.formDescriptionAr,
      imageAltAr: form.formImageAltAr,
      itemTitleAr: form.formItemTitleAr,
      itemDescriptionAr: form.formItemDescriptionAr,
      isPublished: form.formIsPublished,
    };

    setIsSaving(true);
    try {
      if (editingId) {
        await updateBlog(editingId, blogData);
        toast.success('Blog updated successfully!');
      } else {
        await createBlog(blogData);
        toast.success('Blog created successfully!');
      }
      loadBlogs();
      closeModal();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save blog.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog? Its sections and images are deleted too.')) return;
    try {
      await deleteBlog(id);
      toast.success('Blog deleted successfully!');
      loadBlogs();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete blog.'));
    }
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Blogs Management" />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Blogs</h2>
            <p className="mt-1 text-sm text-gray-500">Manage the articles on the website</p>
          </div>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Blog
          </button>
        </div>

        {/* Blog Grid */}
        <div className="space-y-4">
          <div className="flex justify-end">
            <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">
              {[
                ['en', 'English'],
                ['ar', 'Arabic'],
              ].map(([lang, label]) => (
                <button
                  key={lang}
                  onClick={() => setViewLanguage(lang)}
                  className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                    viewLanguage === lang ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-gray-500">Loading...</p>
          ) : blogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-12 text-center text-gray-500">
              No blogs yet. Click &quot;Add New Blog&quot; to write the first one.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => {
                const isRtl = viewLanguage === 'ar';
                const title = isRtl ? blog.titleAr || 'No Arabic Title' : blog.titleEn || 'No English Title';
                const imageAlt = isRtl ? blog.imageAltAr || 'No Arabic Alt' : blog.imageAltEn;
                const image = (isRtl ? blog.imageAr : blog.imageEn) || blog.imageAr || blog.imageEn;

                return (
                  <div
                    key={blog.id}
                    className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white"
                    dir={isRtl ? 'rtl' : 'ltr'}
                  >
                    <div className="absolute top-3 right-3 z-10">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                          blog.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {blog.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <div className="aspect-video w-full overflow-hidden bg-gray-100">
                      {image ? <img src={image} alt={imageAlt} className="h-full w-full object-cover" /> : <ImagePlaceholder />}
                    </div>
                    <div className="p-5">
                      <div className="mb-3">
                        <span className="inline-block rounded bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                          {getCategoryName(blog.category, viewLanguage)}
                        </span>
                      </div>
                      <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-800">{title}</h3>
                      <p className="mb-2 line-clamp-2 text-sm text-gray-500">
                        Slug-ar:{' '}
                        <span className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs" dir="auto">
                          {blog.slugAr}
                        </span>
                      </p>
                      <p className="mb-2 line-clamp-2 text-sm text-gray-500">
                        Slug-en: <span className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">{blog.slug}</span>
                      </p>
                      <p className="mb-4 line-clamp-2 text-sm text-gray-500">Alt: {imageAlt}</p>
                      <Link href={`/dashboard/blog/${blog.id}`} className="mb-4 block text-sm text-blue-600 hover:underline">
                        More Details
                      </Link>
                      <div className="flex gap-2 border-t border-gray-100 pt-4">
                        <button
                          onClick={() => openModal(blog)}
                          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(blog.id)}
                          className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
            <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">{editingId ? 'Edit Blog' : 'Add New Blog'}</h3>
                <button onClick={closeModal} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* SHARED FIELDS */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="formCategory"
                      value={form.formCategory}
                      onChange={(e) => setField('formCategory', Number(e.target.value))}
                      className={inputClass}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nameEn} — {cat.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Related Procedure</label>
                    <select name="formProcedureSlug" value={form.formProcedureSlug} onChange={handleInputChange} className={inputClass}>
                      <option value="">— None —</option>
                      {PROCEDURE_OPTIONS.map((option) => (
                        <option key={option.slug} value={option.slug}>
                          {option.nameEn} — {option.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Slug <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="formSlug"
                      value={form.formSlug}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="my-blog-post-slug"
                      dir="ltr"
                    />
                    <p className="mt-1 text-xs text-gray-400">/en/articles/{form.formSlug || '…'}/</p>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Slug Ar <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="formSlugAr"
                      value={form.formSlugAr}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="العنوان-بالعربي"
                      dir="auto"
                    />
                    <p className="mt-1 text-xs text-gray-400">/ar/articles/{form.formSlugAr || '…'}/</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Source Link (medical reference)</label>
                    <input
                      type="url"
                      name="formSourceUrl"
                      value={form.formSourceUrl}
                      onChange={handleInputChange}
                      className={inputClass}
                      placeholder="https://www.nhs.uk/..."
                      dir="ltr"
                    />
                  </div>

                  {/* Published Status */}
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Status</label>
                    <button
                      type="button"
                      onClick={() => setField('formIsPublished', !form.formIsPublished)}
                      className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                        form.formIsPublished
                          ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100 focus:ring-green-500'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 focus:ring-gray-500'
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full border-2 ${
                          form.formIsPublished ? 'border-green-600 bg-green-500' : 'border-gray-400 bg-gray-300'
                        }`}
                      />
                      {form.formIsPublished ? 'Published' : 'Draft'}
                    </button>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* ENGLISH FIELDS */}
                  <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                    <h4 className="flex items-center gap-2 font-semibold text-gray-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-100 text-xs font-bold text-blue-600">
                        EN
                      </span>
                      English Content
                    </h4>
                    <div>
                      <label className={labelClass}>Blog Image (English)</label>
                      <div className="flex items-center gap-4">
                        {form.formImageEn && (
                          <img src={form.formImageEn} alt="Preview" className="h-16 w-16 rounded-lg object-cover" />
                        )}
                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'en')} className={fileClass} />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="formTitleEn"
                        value={form.formTitleEn}
                        onChange={handleInputChange}
                        onBlur={() => handleTitleBlur('en')}
                        required
                        className={inputClass}
                        placeholder="Enter blog title"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        Description <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="formDescriptionEn"
                        value={form.formDescriptionEn}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        className={inputClass}
                        placeholder="Short summary shown on the article card"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Image Alt Text</label>
                      <input
                        type="text"
                        name="formImageAltEn"
                        value={form.formImageAltEn}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Enter image description"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Source Name</label>
                      <input
                        type="text"
                        name="formSourceNameEn"
                        value={form.formSourceNameEn}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="NHS — Hernia information"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Meta Title</label>
                      <input
                        type="text"
                        name="formItemTitleEn"
                        value={form.formItemTitleEn}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="SEO Title (defaults to the title)"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Meta Description</label>
                      <textarea
                        name="formItemDescriptionEn"
                        value={form.formItemDescriptionEn}
                        onChange={handleInputChange}
                        rows={3}
                        className={inputClass}
                        placeholder="SEO Description (defaults to the description)"
                      />
                    </div>
                  </div>

                  {/* ARABIC FIELDS */}
                  <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50/50 p-4" dir="rtl">
                    <h4 className="flex items-center gap-2 font-semibold text-gray-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-green-100 text-xs font-bold text-green-600">
                        AR
                      </span>
                      المحتوى العربي
                    </h4>
                    <div>
                      <label className={labelClass}>صورة المقال (عربي)</label>
                      <div className="flex items-center gap-4">
                        {form.formImageAr && (
                          <img src={form.formImageAr} alt="Preview" className="h-16 w-16 rounded-lg object-cover" />
                        )}
                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'ar')} className={fileClass} />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>
                        العنوان <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="formTitleAr"
                        value={form.formTitleAr}
                        onChange={handleInputChange}
                        onBlur={() => handleTitleBlur('ar')}
                        required
                        className={inputClass}
                        placeholder="أدخل عنوان المقال"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        الوصف <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="formDescriptionAr"
                        value={form.formDescriptionAr}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        className={inputClass}
                        placeholder="ملخص قصير يظهر في بطاقة المقال"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>نص بديل للصورة</label>
                      <input
                        type="text"
                        name="formImageAltAr"
                        value={form.formImageAltAr}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="أدخل وصف الصورة"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>اسم المصدر</label>
                      <input
                        type="text"
                        name="formSourceNameAr"
                        value={form.formSourceNameAr}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="NHS — معلومات عن الفتق"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>عنوان SEO</label>
                      <input
                        type="text"
                        name="formItemTitleAr"
                        value={form.formItemTitleAr}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="عنوان SEO (افتراضيًا: العنوان)"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>وصف SEO</label>
                      <textarea
                        name="formItemDescriptionAr"
                        value={form.formItemDescriptionAr}
                        onChange={handleInputChange}
                        rows={3}
                        className={inputClass}
                        placeholder="وصف SEO (افتراضيًا: الوصف)"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex min-w-[120px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <Spinner />
                        Saving...
                      </>
                    ) : editingId ? (
                      'Save Changes'
                    ) : (
                      'Create Blog'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
