'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import PageBreadcrumb from '../components/PageBreadcrumb';
import RichTextEditor from '../components/RichTextEditor';
import Spinner from '../components/Spinner';
import { errorMessage } from '../api/axiosInstance';
import { createFAQ, deleteFAQ, getAllFAQs, updateFAQ } from '../api/faq';

// Port of the Dr. AlMunifi dashboard's FAQ page. Added for this site: where each question appears
// (the FAQ page and/or the home page's FAQ section) and the order in which questions are listed.

const isEmptyHtml = (html) => !String(html || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();

const toggleClass = (on) =>
  `flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition focus:ring-2 focus:ring-offset-2 focus:outline-none ${
    on
      ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100 focus:ring-green-500'
      : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 focus:ring-gray-500'
  }`;
const dotClass = (on) => `h-4 w-4 rounded-full border-2 ${on ? 'border-green-600 bg-green-500' : 'border-gray-400 bg-gray-300'}`;

export default function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [questionEn, setQuestionEn] = useState('');
  const [questionAr, setQuestionAr] = useState('');
  const [answer, setAnswer] = useState({ en: '', ar: '' });
  const [editingId, setEditingId] = useState(null);
  const [isPublished, setIsPublished] = useState(true);
  const [showOnFaq, setShowOnFaq] = useState(true);
  const [showOnHome, setShowOnHome] = useState(false);
  const [position, setPosition] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const [viewLanguage, setViewLanguage] = useState('ar');
  const [isSaving, setIsSaving] = useState(false);
  const editorRefEn = useRef(null);
  const editorRefAr = useRef(null);

  const loadFAQs = async () => {
    try {
      setFaqs(await getAllFAQs());
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load FAQs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllFAQs()
      .then(setFaqs)
      .catch((error) => toast.error(errorMessage(error, 'Failed to load FAQs.')))
      .finally(() => setLoading(false));
  }, []);

  const openEditor = (faq) => {
    setQuestionEn(faq?.questionEn || '');
    setQuestionAr(faq?.questionAr || '');
    setAnswer({ en: faq?.answerEn || '', ar: faq?.answerAr || '' });
    setEditingId(faq?.id ?? null);
    setIsPublished(faq ? faq.isPublished : true);
    setShowOnFaq(faq ? faq.showOnFaq : true);
    setShowOnHome(faq ? faq.showOnHome : false);
    setPosition(faq ? String(faq.position) : '');
    setEditorKey((key) => key + 1); // remounts the editors with this question's answers
    setShowEditor(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setShowEditor(false);
  };

  const handleSaveAnswer = async () => {
    const htmlEn = editorRefEn.current ? editorRefEn.current.getContent().html : '';
    const htmlAr = editorRefAr.current ? editorRefAr.current.getContent().html : '';

    if (!questionAr.trim()) return toast.error('Please enter the question in Arabic');
    if (isEmptyHtml(htmlAr)) return toast.error('Please enter the answer in Arabic');
    if (questionEn.trim() && isEmptyHtml(htmlEn)) return toast.error('Please enter the English answer, or clear the English question');

    setIsSaving(true);
    try {
      const faqData = {
        questionEn,
        questionAr,
        answerEn: isEmptyHtml(htmlEn) ? '' : htmlEn,
        answerAr: htmlAr,
        isPublished,
        showOnFaq,
        showOnHome,
        position,
      };
      if (editingId) {
        await updateFAQ(editingId, faqData);
        toast.success('FAQ updated successfully!');
      } else {
        await createFAQ(faqData);
        toast.success('FAQ added successfully!');
      }
      setEditingId(null);
      setShowEditor(false);
      loadFAQs();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save FAQ'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFAQ = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await deleteFAQ(id);
      toast.success('FAQ deleted successfully');
      if (editingId === id) handleCancelEdit();
      loadFAQs();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete FAQ'));
    }
  };

  // Quick toggles from the list (published / shown on the home page).
  const handleToggle = async (faq, field) => {
    try {
      await updateFAQ(faq.id, { ...faq, [field]: !faq[field] });
      toast.success('FAQ updated');
      loadFAQs();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to update status'));
    }
  };

  const faqPageCount = faqs.filter((faq) => faq.showOnFaq && faq.isPublished).length;
  const homeCount = faqs.filter((faq) => faq.showOnHome && faq.isPublished).length;

  return (
    <div>
      <PageBreadcrumb pageTitle="FAQ Management" />

      <div className="space-y-6">
        {/* Header with Add Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Frequently Asked Questions</h2>
            <p className="mt-1 text-sm text-gray-500">
              Choose for each question where it appears: the FAQ page, the home page&apos;s FAQ section, or both.
            </p>
          </div>
          {!showEditor && (
            <button
              onClick={() => openEditor(null)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New FAQ
            </button>
          )}
        </div>

        {/* FAQ Editor Card */}
        {showEditor && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-800">{editingId ? 'Edit FAQ' : 'Add New FAQ'}</h3>
              <button onClick={handleCancelEdit} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
              {/* English Side */}
              <div className="space-y-6">
                <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">ENGLISH</span>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Question (English)</label>
                  <input
                    type="text"
                    value={questionEn}
                    onChange={(e) => setQuestionEn(e.target.value)}
                    placeholder="Enter your question here..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-400">Leave empty to hide this question on the English site.</p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Answer (English)</label>
                  <RichTextEditor
                    key={`en-${editorKey}`}
                    ref={editorRefEn}
                    initialHtml={answer.en}
                    placeholder="Enter the answer with rich formatting..."
                    minHeight="250px"
                    showSaveButton={false}
                    showClearButton={false}
                    direction="ltr"
                  />
                </div>
              </div>

              {/* Arabic Side */}
              <div className="space-y-6" dir="rtl">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">ARABIC</span>
                  <span className="text-sm font-medium text-gray-700">المحتوى العربي</span>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    السؤال (بالعربية) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={questionAr}
                    onChange={(e) => setQuestionAr(e.target.value)}
                    placeholder="أدخل السؤال هنا..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    الإجابة (بالعربية) <span className="text-red-500">*</span>
                  </label>
                  <RichTextEditor
                    key={`ar-${editorKey}`}
                    ref={editorRefAr}
                    initialHtml={answer.ar}
                    placeholder="أدخل الإجابة هنا..."
                    minHeight="250px"
                    showSaveButton={false}
                    showClearButton={false}
                    direction="rtl"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={handleSaveAnswer}
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <Spinner /> Saving...
                  </>
                ) : editingId ? (
                  'Update FAQ'
                ) : (
                  'Save FAQ'
                )}
              </button>
              <button type="button" onClick={() => setIsPublished(!isPublished)} className={toggleClass(isPublished)}>
                <div className={dotClass(isPublished)} />
                {isPublished ? 'Published' : 'Draft'}
              </button>
              <button type="button" onClick={() => setShowOnFaq(!showOnFaq)} className={toggleClass(showOnFaq)}>
                <div className={dotClass(showOnFaq)} />
                FAQ page
              </button>
              <button type="button" onClick={() => setShowOnHome(!showOnHome)} className={toggleClass(showOnHome)}>
                <div className={dotClass(showOnHome)} />
                Home page
              </button>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                Order
                <input
                  type="number"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Last"
                  className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <button
                onClick={handleCancelEdit}
                className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* FAQ List */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-gray-800">
              All FAQs ({faqs.length}){' '}
              <span className="text-sm font-normal text-gray-500">
                · {faqPageCount} on the FAQ page · {homeCount} on the home page
              </span>
            </h3>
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
          ) : faqs.length === 0 ? (
            <div className="py-12 text-center">
              <h3 className="text-lg font-medium text-gray-900">No FAQs yet</h3>
              <p className="mt-2 text-sm text-gray-500">Get started by creating your first FAQ</p>
              <button
                onClick={() => openEditor(null)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Add Your First FAQ
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq) => {
                const isRtl = viewLanguage === 'ar';
                const question = isRtl ? faq.questionAr : faq.questionEn || 'No English translation (hidden on the English site)';
                const answerHtml = isRtl ? faq.answerAr : faq.answerEn || '<p>No English translation available</p>';

                return (
                  <div
                    key={faq.id}
                    className={`rounded-lg border transition hover:border-gray-300 ${
                      faq.isPublished ? 'border-gray-200 bg-gray-50' : 'border-red-100 bg-red-50/50'
                    }`}
                    dir={isRtl ? 'rtl' : 'ltr'}
                  >
                    <div className="p-5">
                      <div className="mb-3 flex items-start justify-between gap-4">
                        <div className="flex flex-1 flex-wrap items-center gap-2">
                          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-100 px-1.5 text-xs font-semibold text-blue-600">
                            {faq.position}
                          </span>
                          <h4 className="text-lg font-semibold text-gray-800">{question}</h4>
                          <button
                            onClick={() => handleToggle(faq, 'isPublished')}
                            className={`rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
                              faq.isPublished
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title="Publish / unpublish"
                          >
                            {faq.isPublished ? 'Active' : 'Inactive'}
                          </button>
                          <button
                            onClick={() => handleToggle(faq, 'showOnFaq')}
                            className={`rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
                              faq.showOnFaq
                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title="Show on the FAQ page"
                          >
                            {faq.showOnFaq ? 'FAQ page ✓' : 'FAQ page'}
                          </button>
                          <button
                            onClick={() => handleToggle(faq, 'showOnHome')}
                            className={`rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
                              faq.showOnHome
                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title="Show on the home page"
                          >
                            {faq.showOnHome ? 'Home page ✓' : 'Home page'}
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditor(faq)}
                            className="h-8 rounded-lg bg-blue-600 px-3 text-xs font-medium text-white transition hover:bg-blue-700"
                            title="Edit FAQ"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteFAQ(faq.id)}
                            className="h-8 rounded-lg bg-red-600 px-3 text-xs font-medium text-white transition hover:bg-red-700"
                            title="Delete FAQ"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                      <div
                        className={`prose prose-sm max-w-none text-gray-600 ${faq.isPublished ? 'opacity-100' : 'opacity-60'}`}
                        dangerouslySetInnerHTML={{ __html: answerHtml }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
