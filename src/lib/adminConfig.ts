export type FieldKind = "text" | "area" | "rich" | "image" | "file" | "date" | "select" | "number" | "bool";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  dir?: "rtl" | "ltr";
  max?: number;
  options?: { value: string; label: string }[];
  ts?: boolean; // date stored as a timestamp (created_at): only rewritten when the date was changed
  def?: string | boolean;
  help?: string;
};

export type ContentType = {
  key: string;
  table: string;
  label: string;
  single: string;
  idKind: "int" | "uuid";
  titleCol: string;
  dateCol: string | null;
  order?: { col: string; asc?: boolean };
  badgeCol?: string;
  hasWp?: boolean;
  publishedCol?: string;
  view?: string;
  fields: Field[];
};

const KINDS = [
  { value: "activity", label: "نشاط للاتحاد" },
  { value: "course", label: "دورة فلكية" },
  { value: "seminar", label: "ندوة" },
  { value: "festival", label: "مهرجان فلكي" },
];

const T_AR: Field = { name: "title_ar", label: "العنوان بالعربية", kind: "text", required: true, dir: "rtl" };
const T_EN: Field = { name: "title_en", label: "Title in English (اختياري)", kind: "text", dir: "ltr" };
const C_AR: Field = { name: "content_ar", label: "النص بالعربية", kind: "rich", required: true, dir: "rtl" };
const C_EN: Field = { name: "content_en", label: "Text in English (اختياري)", kind: "rich", dir: "ltr" };

export const CONTENT_TYPES: ContentType[] = [
  {
    key: "news", table: "news", label: "الأخبار", single: "خبر", idKind: "int",
    titleCol: "title_ar", dateCol: "created_at", hasWp: true, view: "/ar/news/{id}",
    fields: [
      T_AR, C_AR, T_EN, C_EN,
      { name: "image_url", label: "صورة الغلاف", kind: "image" },
      { name: "created_at", label: "التاريخ (اختياري، الافتراضي اليوم)", kind: "date", ts: true },
    ],
  },
  {
    key: "articles", table: "articles", label: "المقالات", single: "مقال", idKind: "uuid",
    titleCol: "title_ar", dateCol: "created_at", hasWp: true, publishedCol: "published", view: "/ar/articles/{id}",
    fields: [
      T_AR, C_AR, T_EN, C_EN,
      { name: "author", label: "الكاتب (اختياري)", kind: "text", max: 120 },
      { name: "image_url", label: "صورة الغلاف", kind: "image" },
      { name: "created_at", label: "التاريخ (اختياري، الافتراضي اليوم)", kind: "date", ts: true },
      { name: "published", label: "منشور على الموقع (أزل العلامة لإخفائه دون حذفه)", kind: "bool", def: true },
    ],
  },
  {
    key: "events", table: "events", label: "الفعاليات", single: "فعالية", idKind: "int",
    titleCol: "title_ar", dateCol: "event_date", badgeCol: "type", hasWp: true, view: "/ar/media-center/events/{id}",
    fields: [
      { name: "type", label: "النوع", kind: "select", required: true, options: KINDS },
      { name: "title_ar", label: "العنوان بالعربية", kind: "text", required: true, dir: "rtl" },
      T_EN,
      { name: "event_date", label: "تاريخ الفعالية (يحدد الترتيب على الموقع)", kind: "date" },
      { name: "summary_ar", label: "ملخص قصير بالعربية (يظهر في البطاقة)", kind: "area", dir: "rtl", max: 1500 },
      { name: "summary_en", label: "Short summary in English (اختياري)", kind: "area", dir: "ltr", max: 1500 },
      { name: "content_ar", label: "التفاصيل بالعربية (اختياري)", kind: "rich", dir: "rtl" },
      C_EN,
      { name: "image_url", label: "صورة الغلاف", kind: "image" },
    ],
  },
  {
    key: "publications", table: "publications", label: "إصدارات الاتحاد", single: "إصدار", idKind: "int",
    titleCol: "title_ar", dateCol: "created_at", hasWp: true, view: "/ar/library/publications",
    fields: [
      T_AR, T_EN,
      { name: "cover_image_url", label: "صورة الغلاف", kind: "image" },
      { name: "file_url", label: "ملف PDF", kind: "file", required: true, help: "ارفع الملف (حتى 25 ميغابايت) أو الصق رابطًا يبدأ بـ https://" },
      { name: "created_at", label: "التاريخ (يحدد الترتيب)", kind: "date", ts: true },
    ],
  },
  {
    key: "library", table: "library_items", label: "مجلات المكتبة", single: "ملف", idKind: "int",
    titleCol: "title_ar", dateCol: "created_at", badgeCol: "category", view: "/ar/library/magazines",
    fields: [
      { name: "category", label: "القسم", kind: "select", required: true, options: [{ value: "magazine", label: "مجلة" }, { value: "publication", label: "إصدار" }] },
      T_AR, T_EN,
      { name: "file_url", label: "ملف PDF", kind: "file", required: true, help: "ارفع الملف (حتى 25 ميغابايت) أو الصق رابطًا يبدأ بـ https://" },
      { name: "created_at", label: "التاريخ (يحدد الترتيب)", kind: "date", ts: true },
    ],
  },
  {
    key: "reference", table: "reference_pages", label: "مرجع فلكي", single: "صفحة مرجع", idKind: "int",
    titleCol: "title_ar", dateCol: null, order: { col: "sort_order", asc: true }, hasWp: true, view: "/ar/reference/{id}",
    fields: [
      T_AR, C_AR, T_EN, C_EN,
      { name: "cover_url", label: "صورة (اختياري)", kind: "image" },
      { name: "sort_order", label: "الترتيب في القائمة (الأصغر أولًا)", kind: "number", def: "100" },
    ],
  },
  {
    key: "conferences", table: "conferences", label: "المؤتمرات", single: "مؤتمر", idKind: "int",
    titleCol: "title_ar", dateCol: null, order: { col: "id", asc: false }, publishedCol: "published",
    fields: [
      T_AR,
      T_EN,
      { name: "slug", label: "الرابط المختصر (إنجليزي، بدون مسافات)", kind: "text", required: true, dir: "ltr", help: "مثال: 8th-arab-conference-2027" },
      { name: "summary_ar", label: "ملخص قصير بالعربية", kind: "area", dir: "rtl", max: 1500 },
      { name: "summary_en", label: "Short summary in English (اختياري)", kind: "area", dir: "ltr", max: 1500 },
      { name: "content_ar", label: "التفاصيل بالعربية", kind: "rich", dir: "rtl" },
      C_EN,
      { name: "location_ar", label: "المكان بالعربية", kind: "text", dir: "rtl" },
      { name: "location_en", label: "Location in English (اختياري)", kind: "text", dir: "ltr" },
      { name: "start_date", label: "تاريخ البدء", kind: "date" },
      { name: "end_date", label: "تاريخ الانتهاء", kind: "date" },
      { name: "registration_url", label: "رابط التسجيل (اختياري)", kind: "text", dir: "ltr" },
      { name: "contact_email", label: "بريد التواصل (اختياري)", kind: "text", dir: "ltr" },
      { name: "image_url", label: "صورة الغلاف", kind: "image" },
      { name: "published", label: "منشور", kind: "bool", def: true },
    ],
  },
];

export const getType = (key: string) => CONTENT_TYPES.find((t) => t.key === key);
