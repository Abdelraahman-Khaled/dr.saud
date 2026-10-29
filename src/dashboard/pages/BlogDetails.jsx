'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import PageBreadcrumb from '../components/PageBreadcrumb';
import RichTextEditor from '../components/RichTextEditor';
import Spinner from '../components/Spinner';
import { errorMessage } from '../api/axiosInstance';
import {
  deleteBlogContent,
  getBlogById,
  getBlogContents,
  getCategoryName,
  saveBlogContents,
  updateBlogContent,
} from '../api/blog';

// Port of the Dr. AlMunifi dashboard's BlogDetails page (/blog/:id): the article's sections, each
// with an English and an Arabic editor and its own images, plus a preview. Changes from the
// reference: each section saves on its own (no "merged" save), removed images are deleted on the
// server when the section is saved, and the per-blog FAQ block is left out (this site has one FAQ).

const isTemp = (id) => id.toString().startsWith('temp-');

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });

export default function BlogDetails({ id }) {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [viewLanguage, setViewLanguage] = useState('ar');
  const [isPreview, setIsPreview] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const editorRefs = useRef({});

  const fetchBlog = useCallback(async () => {
    const [blogMeta, contents] = await Promise.all([getBlogById(id), getBlogContents(id)]);
    return { ...blogMeta, blocks: contents.blocks || [], gallery: contents.gallery || [] };
  }, [id]);

  const loadBlog = async () => {
    try {
      setBlog(await fetchBlog());
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load blog details.'));
    }
  };

  useEffect(() => {
    fetchBlog()
      .then(setBlog)
      .catch((error) => toast.error(errorMessage(error, 'Failed to load blog details.')))
      .finally(() => setLoading(false));
  }, [fetchBlog]);

  // Latest HTML of a section: from its editor when it is mounted, else what was loaded.
  const blockHtml = (block, lang) => {
    const editor = editorRefs.current[`${block.id}-${lang}`];
    if (editor) return editor.getContent().html;
    return lang === 'en' ? block.contentHtmlEn || '' : block.contentHtmlAr || '';
  };

  const handleTogglePreview = () => {
    if (!blog) return;
    if (!isPreview) {
      // Going into preview mode: gather the latest content from the editors.
      setBlog({
        ...blog,
        blocks: blog.blocks.map((block) => ({
          ...block,
          contentHtmlEn: blockHtml(block, 'en'),
          contentHtmlAr: blockHtml(block, 'ar'),
        })),
      });
    }
    setIsPreview(!isPreview);
  };

  const handleAddBlock = () => {
    if (!blog) return;
    const newBlock = { id: `temp-${Date.now()}`, contentEn: '', contentHtmlEn: '', contentAr: '', contentHtmlAr: '' };
    setBlog({ ...blog, blocks: [...blog.blocks, newBlock] });
    setHasUnsavedChanges(true);
  };

  const handleRemoveBlock = async (blockId) => {
    if (!blog || !window.confirm('Are you sure you want to remove this section?')) return;
    try {
      if (!isTemp(blockId)) {
        await deleteBlogContent(blog.id, blockId);
        toast.success('Section deleted successfully');
      } else {
        setHasUnsavedChanges(false);
      }
      setBlog({
        ...blog,
        blocks: blog.blocks.filter((b) => b.id !== blockId),
        gallery: (blog.gallery || []).filter((img) => img.relatedBlockId !== blockId),
      });
      delete editorRefs.current[`${blockId}-en`];
      delete editorRefs.current[`${blockId}-ar`];
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete section from server'));
    }
  };

  // --- Section images ---

  const handleUploadImages = async (e, blockId) => {
    if (!blog || !e.target.files) return;
    const files = Array.from(e.target.files);
    e.target.value = '';
    const newImages = [];
    for (const file of files) {
      newImages.push({
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        url: await fileToBase64(file),
        name: file.name,
        altEn: '',
        altAr: '',
        relatedBlockId: blockId,
        file,
      });
    }
    setBlog((current) => ({ ...current, gallery: [...(current.gallery || []), ...newImages] }));
  };

  // New images disappear right away; saved ones are deleted on the server when the section is saved.
  const handleRemoveImage = (imageId) => {
    if (!blog || !window.confirm('Remove this image? It is deleted when you save the section.')) return;
    setBlog({
      ...blog,
      gallery: (blog.gallery || [])
        .map((img) => (img.id === imageId ? { ...img, destroyed: true } : img))
        .filter((img) => !(img.destroyed && isTemp(img.id))),
    });
  };

  const handleImageChange = (imageId, field, value) => {
    setBlog((current) => ({
      ...current,
      gallery: (current.gallery || []).map((img) => (img.id === imageId ? { ...img, [field]: value } : img)),
    }));
  };

  const handleSaveSection = async (blockId) => {
    const block = blog?.blocks.find((b) => b.id === blockId);
    if (!block) return;

    const htmlEn = blockHtml(block, 'en');
    const htmlAr = blockHtml(block, 'ar');
    const isEmpty = (html) => !html.replace(/<[^>]+>/g, '').trim();
    const sectionImages = (blog.gallery || []).filter((img) => img.relatedBlockId === blockId);
    if (isEmpty(htmlAr) && isEmpty(htmlEn) && !sectionImages.some((img) => !img.destroyed)) {
      toast.error('Write the section content before saving.');
      return;
    }

    const formData = new FormData();
    formData.append('content[content_en]', htmlEn);
    formData.append('content[content_ar]', htmlAr);
    formData.append('content[is_published]', '1');
    // Every image of this section is sent: new files, alt text changes and removals.
    sectionImages.forEach((img, index) => {
      const key = `content[content_photos_attributes][${index}]`;
      if (!isTemp(img.id)) formData.append(`${key}[id]`, img.id);
      if (img.destroyed) {
        formData.append(`${key}[_destroy]`, '1');
        return;
      }
      if (img.file) formData.append(`${key}[photo]`, img.file);
      formData.append(`${key}[alt_en]`, img.altEn || '');
      formData.append(`${key}[alt_ar]`, img.altAr || '');
    });

    setSavingId(blockId);
    try {
      if (isTemp(blockId)) {
        await saveBlogContents(blog.id, formData);
        toast.success('New section created successfully!');
        setHasUnsavedChanges(false);
      } else {
        await updateBlogContent(blog.id, blockId, formData);
        toast.success('Section updated successfully!');
      }
      await loadBlog(); // Reload to get the real ids
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save section.'));
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  if (!blog) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold">Blog not found</h2>
        <Link href="/dashboard/blogs" className="mt-4 inline-block text-blue-600 hover:underline">
          Back to Blogs
        </Link>
      </div>
    );
  }

  const isRtl = viewLanguage === 'ar';
  const activeTitle = isRtl ? blog.titleAr || 'Untitled (Arabic)' : blog.titleEn || 'Untitled (English)';
  const activeImage = isRtl ? blog.imageAr || blog.image : blog.imageEn || blog.image;
  const activeImageAlt = isRtl ? blog.imageAltAr : blog.imageAltEn;
  const siteLink = isRtl ? `/ar/articles/${blog.slugAr}/` : `/en/articles/${blog.slug}/`;

  const languageToggle = (labels) => (
    <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1" dir="ltr">
      {[
        ['en', labels[0]],
        ['ar', labels[1]],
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
  );

  const renderPreview = () => (
    <div className="mx-auto max-w-4xl" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="mb-6 flex justify-end">{languageToggle(['English Preview', 'Arabic Preview'])}</div>
      {activeImage && (
        <div className="mb-8 overflow-hidden rounded-2xl bg-gray-100">
          <img src={activeImage} alt={activeImageAlt} className="h-auto w-full object-cover" />
        </div>
      )}
      <div className="mb-4 flex items-center gap-4">
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
          {getCategoryName(blog.category, viewLanguage)}
        </span>
        {blog.createdAt && (
          <span className="text-sm text-gray-500">{new Date(blog.createdAt).toLocaleDateString(isRtl ? 'ar-SA' : 'en-GB')}</span>
        )}
      </div>
      <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">{activeTitle}</h1>
      <p className="mb-8 text-lg text-gray-600">{isRtl ? blog.descriptionAr : blog.descriptionEn}</p>
      <div className="space-y-8">
        {blog.blocks.map((block) => {
          const htmlContent = isRtl ? block.contentHtmlAr : block.contentHtmlEn;
          const relatedImages = (blog.gallery || []).filter((img) => img.relatedBlockId === block.id && !img.destroyed);
          if (!htmlContent && !relatedImages.length) return null;
          return (
            <div key={block.id}>
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: htmlContent }} />
              {relatedImages.length > 0 && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedImages.map((img) => (
                    <div key={img.id} className="overflow-hidden rounded-lg bg-gray-100">
                      <img src={img.url} alt={isRtl ? img.altAr : img.altEn} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <PageBreadcrumb pageTitle={isPreview ? 'Preview Blog' : 'Edit Blog Content'} />

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard/blogs"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
            >
              <svg className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Blogs
            </Link>
            <button
              onClick={handleTogglePreview}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isPreview ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isPreview ? 'Edit Mode' : 'Preview'}
            </button>
          </div>

          {!isPreview && (
            <div className="flex items-center gap-3">
              {languageToggle(['English', 'Arabic'])}
              {blog.isPublished ? (
                <a
                  href={siteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 sm:inline-flex"
                >
                  Visit Website
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </a>
              ) : (
                <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">Draft</span>
              )}
            </div>
          )}
        </div>

        {isPreview ? (
          renderPreview()
        ) : (
          <>
            <div className="mb-6 flex items-start gap-6">
              {activeImage && (
                <div className="h-32 w-48 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  <img src={activeImage} alt={activeImageAlt} className="h-full w-full object-cover" />
                </div>
              )}
              <div>
                <div className="mb-2">
                  <span className="inline-block rounded bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                    {getCategoryName(blog.category, viewLanguage)}
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-800">{activeTitle}</h1>
                {blog.createdAt && (
                  <p className="mt-1 text-sm text-gray-500" dir="ltr">
                    Created on {new Date(blog.createdAt).toLocaleDateString('en-GB')}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 space-y-8">
              {blog.blocks.length === 0 && (
                <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
                  <p>No content sections added yet.</p>
                  <p className="text-sm">Click &quot;Add New Text Section&quot; to start writing.</p>
                </div>
              )}

              {blog.blocks.map((block, index) => {
                const sectionImages = (blog.gallery || []).filter((img) => img.relatedBlockId === block.id);
                const visibleImages = sectionImages.filter((img) => !img.destroyed);
                const removedCount = sectionImages.length - visibleImages.length;
                const saving = savingId === block.id;

                return (
                  <div key={block.id} className="relative rounded-xl border border-gray-200 bg-gray-50/50 p-4" dir="ltr">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">
                        Section {index + 1}
                        {isTemp(block.id) && <span className="ml-2 text-orange-600">(not saved yet)</span>}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleSaveSection(block.id)}
                          disabled={savingId !== null}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? (
                            <>
                              <Spinner />
                              Saving...
                            </>
                          ) : isTemp(block.id) ? (
                            'Save Section'
                          ) : (
                            'Update Section'
                          )}
                        </button>
                        <button
                          onClick={() => handleRemoveBlock(block.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Remove Section"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          English Content / المحتوى الإنجليزي
                        </label>
                        <RichTextEditor
                          ref={(ref) => {
                            if (ref) editorRefs.current[`${block.id}-en`] = ref;
                          }}
                          initialHtml={block.contentHtmlEn}
                          direction="ltr"
                          placeholder="Write English section content..."
                          minHeight="300px"
                          showSaveButton={false}
                          showClearButton={false}
                        />
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Arabic Content / المحتوى العربي
                        </label>
                        <RichTextEditor
                          ref={(ref) => {
                            if (ref) editorRefs.current[`${block.id}-ar`] = ref;
                          }}
                          initialHtml={block.contentHtmlAr}
                          direction="rtl"
                          placeholder="اكتب محتوى القسم بالعربية..."
                          minHeight="300px"
                          showSaveButton={false}
                          showClearButton={false}
                        />
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-gray-400">
                      Tip: start each section with a Heading 2: it becomes the section&apos;s entry in the article&apos;s
                      &quot;In this article&quot; list.
                    </p>

                    {/* Section Media */}
                    <div className="mt-8 border-t border-gray-200 pt-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-gray-800">Section Media / صور القسم</h4>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Add Images
                          <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                            onChange={(e) => handleUploadImages(e, block.id)}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {removedCount > 0 && (
                        <p className="mb-3 text-xs text-orange-600">
                          {removedCount} image(s) will be deleted when you click &quot;Update Section&quot;.
                        </p>
                      )}

                      {visibleImages.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
                          <p className="text-sm">No images for this section yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {visibleImages.map((img) => (
                            <div key={img.id} className="group relative rounded-xl border border-gray-200 bg-gray-50 p-4">
                              <button
                                onClick={() => handleRemoveImage(img.id)}
                                className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-600 shadow-sm transition hover:bg-red-200"
                                title="Remove Image"
                              >
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                              <div className="mb-4 h-48 overflow-hidden rounded-lg bg-gray-200">
                                <img src={img.url} alt={img.name} className="h-full w-full object-cover" />
                              </div>
                              {isTemp(img.id) && <p className="mb-2 text-xs text-orange-600">New: saved with the section</p>}
                              <div className="space-y-3">
                                <input
                                  type="text"
                                  value={img.altEn}
                                  onChange={(e) => handleImageChange(img.id, 'altEn', e.target.value)}
                                  placeholder="Alt Text (EN)"
                                  className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-800 focus:border-blue-500 focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={img.altAr}
                                  onChange={(e) => handleImageChange(img.id, 'altAr', e.target.value)}
                                  placeholder="وصف (عربي)"
                                  className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-right text-xs text-gray-800 focus:border-blue-500 focus:outline-none"
                                  dir="rtl"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {hasUnsavedChanges ? (
                <div className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-orange-200 bg-orange-50/30 py-6 text-orange-600">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <p className="font-medium">Please save your content before adding another section</p>
                  <p className="text-xs opacity-80">Click &quot;Save Section&quot; on the new section to proceed</p>
                </div>
              ) : (
                <button
                  onClick={handleAddBlock}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-4 text-gray-500 hover:border-blue-500 hover:text-blue-600"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {isRtl ? 'إضافة قسم جديد' : 'Add New Text Section'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
