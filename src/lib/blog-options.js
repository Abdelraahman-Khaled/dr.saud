// Options shared by the dashboard forms, the API and the public site.

// Article categories. The id is what the database stores; add a new entry to add a category.
export const CATEGORIES = [
  { id: 1, nameAr: 'الفتوق', nameEn: 'Hernias' },
  { id: 2, nameAr: 'جدار البطن', nameEn: 'Abdominal Wall' },
  { id: 3, nameAr: 'الاستعداد والتعافي', nameEn: 'Preparation & Recovery' },
];

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === Number(id)) || CATEGORIES[0];
}

export function getCategoryName(id, lang) {
  const category = getCategory(id);
  return lang === 'ar' ? category.nameAr : category.nameEn;
}

// Procedures an article can be linked to (the slugs match src/content/index.js).
export const PROCEDURE_OPTIONS = [
  { slug: 'abdominal-wall-reconstruction', nameAr: 'إعادة بناء جدار البطن', nameEn: 'Abdominal Wall Reconstruction' },
  { slug: 'hernia-repair', nameAr: 'إصلاح الفتق', nameEn: 'Hernia Repair' },
  { slug: 'gallbladder-removal', nameAr: 'استئصال المرارة بالمنظار', nameEn: 'Laparoscopic Gallbladder Removal' },
  { slug: 'appendectomy', nameAr: 'استئصال الزائدة الدودية', nameEn: 'Appendectomy' },
  { slug: 'cyst-removal', nameAr: 'استئصال الأكياس', nameEn: 'Cyst Removal' },
];

// URL slugs: lowercase letters, digits and dashes (Arabic letters allowed for the Arabic slug).
export const SLUG_PATTERN = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;

export function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
