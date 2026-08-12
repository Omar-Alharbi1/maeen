export const UNIVERSITIES = [
  "جامعة الملك سعود",
  "جامعة الملك عبدالعزيز",
  "جامعة الملك فهد للبترول والمعادن",
  "جامعة الإمام محمد بن سعود الإسلامية",
  "جامعة الملك خالد",
  "جامعة الملك فيصل",
  "جامعة الأميرة نورة بنت عبدالرحمن",
  "جامعة القصيم",
  "جامعة أم القرى",
  "جامعة طيبة",
  "جامعة الطائف",
  "جامعة جازان",
  "جامعة نجران",
  "جامعة حائل",
  "جامعة الجوف",
  "جامعة تبوك",
  "جامعة الحدود الشمالية",
  "جامعة الباحة",
  "جامعة شقراء",
  "جامعة المجمعة",
  "جامعة جدة",
  "جامعة الأمير سطام بن عبدالعزيز",
  "الجامعة الإسلامية بالمدينة المنورة",
  "جامعة الملك عبدالله للعلوم والتقنية (كاوست)",
  "جامعة الأمير سلطان",
  "جامعة الفيصل",
  "جامعة عفت",
  "جامعة دار العلوم",
  "جامعة اليمامة",
  "جامعة الأعمال والتكنولوجيا",
] as const;

export const MAJORS = [
  "علوم الحاسب",
  "تقنية المعلومات",
  "هندسة البرمجيات",
  "أمن المعلومات",
  "الذكاء الاصطناعي وعلوم البيانات",
  "هندسة كهربائية",
  "هندسة ميكانيكية",
  "هندسة مدنية",
  "هندسة صناعية",
  "هندسة بترول",
  "هندسة كيميائية",
  "إدارة أعمال",
  "محاسبة",
  "تمويل",
  "تسويق",
  "نظم المعلومات الإدارية",
  "اقتصاد",
  "قانون",
  "طب",
  "صيدلة",
  "علاج طبيعي",
  "تمريض",
  "علوم صحية",
  "تصميم جرافيك",
  "عمارة",
  "تربية وتعليم",
  "علوم اجتماعية",
  "إعلام واتصال",
  "لغة إنجليزية وترجمة",
  "علوم بيئية وجيولوجيا",
] as const;

export const TRAINING_TYPES = [
  { value: "coop", label: "تدريب تعاوني" },
  { value: "summer", label: "تدريب صيفي" },
  { value: "both", label: "كلاهما" },
] as const;

export const CITIES = [
  { value: "all", label: "جميع المدن" },
  { value: "riyadh", label: "الرياض" },
  { value: "jeddah", label: "جدة" },
  { value: "makkah", label: "مكة" },
  { value: "madinah", label: "المدينة" },
  { value: "dammam", label: "الدمام" },
  { value: "khobar", label: "الخبر" },
  { value: "qassim", label: "القصيم" },
  { value: "abha", label: "أبها" },
  { value: "tabuk", label: "تبوك" },
  { value: "remote", label: "عن بُعد" },
] as const;

export type TrainingType = (typeof TRAINING_TYPES)[number]["value"];
export type CityValue = (typeof CITIES)[number]["value"];

export function cityLabel(value: string): string {
  return CITIES.find((c) => c.value === value)?.label ?? value;
}

export function trainingLabel(value: string): string {
  return TRAINING_TYPES.find((t) => t.value === value)?.label ?? value;
}
