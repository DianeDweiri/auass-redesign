"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";

export const metadata = { title: "نموذج الانتساب | Application Form" };

export default function ApplyPage() {
  const params = useParams();
  const locale = params.locale as string;

  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name_ar: "",
    name_en: "",
    country: "",
    nationality: "",
    institution: "",
    degree: "bachelor",
    specialization: "",
    membership_type: "active",
    heard_about_us: "friend",
    phone: "",
    email: "",
    agreed_to_terms: false,
  });

  const t = (ar: string, en: string) => (locale === "ar" ? ar : en);

  const handleChange = (key: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.agreed_to_terms) {
      setError(t("يجب الموافقة على الشروط أولًا.", "You must agree to the terms first."));
      return;
    }

    setSubmitting(true);

    let photo_url: string | null = null;

    if (photo) {
      const fileExt = photo.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("affiliation-photos")
        .upload(fileName, photo);

      if (uploadError) {
        setError(t("فشل رفع الصورة، حاول مجددًا.", "Failed to upload photo, please try again."));
        setSubmitting(false);
        return;
      }

      const { data: urlData } = supabase.storage.from("affiliation-photos").getPublicUrl(fileName);
      photo_url = urlData.publicUrl;
    }

    const { error: insertError } = await supabase.from("affiliation_requests").insert({
      ...form,
      photo_url,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("حدث خطأ أثناء إرسال الطلب، حاول مجددًا.", "An error occurred while submitting, please try again."));
      console.error(insertError);
      return;
    }

    setSuccess(true);
  };

  if (success) {
    return (
      <main className="px-6 py-24 max-w-2xl mx-auto min-h-screen flex flex-col items-center justify-center text-center">
        <h1 className="text-2xl md:text-3xl font-bold mb-4">{t("تم إرسال طلبك بنجاح", "Your request was submitted successfully")}</h1>
        <p className="text-gray-400 mb-8">{t("سنتواصل معك قريبًا بخصوص طلب الانتساب.", "We will contact you soon regarding your membership request.")}</p>
        <a href={`/${locale}`} className="px-6 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200 font-medium">{t("العودة للرئيسية", "Back to Home")}</a>
      </main>
    );
  }

  const inputClass = "w-full px-4 py-3.5 sm:py-3 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none text-base sm:text-sm placeholder:text-gray-500";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <main className="px-6 py-24 max-w-2xl mx-auto min-h-screen">
      <h1 className="text-2xl md:text-4xl font-bold text-center mb-10">{t("نموذج طلب الانتساب", "Membership Application Form")}</h1>

      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-10">
        <div>
          <label className={labelClass}>{t("الصورة الشخصية", "Personal Photo")}</label>
          <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="text-sm text-gray-400" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t("الاسم بالعربية *", "Name in Arabic *")}</label>
            <input required value={form.name_ar} onChange={(e) => handleChange("name_ar", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t("الاسم بالإنجليزية *", "Name in English *")}</label>
            <input required value={form.name_en} onChange={(e) => handleChange("name_en", e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t("البلد *", "Country *")}</label>
            <input required value={form.country} onChange={(e) => handleChange("country", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t("الجنسية *", "Nationality *")}</label>
            <input required value={form.nationality} onChange={(e) => handleChange("nationality", e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t("الجامعة / المؤسسة *", "University / Institution *")}</label>
          <input required value={form.institution} onChange={(e) => handleChange("institution", e.target.value)} className={inputClass} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t("الدرجة العلمية *", "Academic Degree *")}</label>
            <select required value={form.degree} style={{ colorScheme: "dark" }} onChange={(e) => handleChange("degree", e.target.value)} className={inputClass}>
              <option value="bachelor">{t("البكالوريوس", "Bachelor's")}</option>
              <option value="master">{t("الماجستير", "Master's")}</option>
              <option value="phd">{t("الدكتوراه", "PhD")}</option>
              <option value="professor">{t("أستاذ جامعي (بروفيسور)", "Professor")}</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("التخصص *", "Specialization *")}</label>
            <input required value={form.specialization} onChange={(e) => handleChange("specialization", e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t("نوع العضوية *", "Membership Type *")}</label>
          <select required value={form.membership_type} style={{ colorScheme: "dark" }} onChange={(e) => handleChange("membership_type", e.target.value)} className={inputClass}>
            <option value="active">{t("عضو عامل", "Active Member")}</option>
            <option value="associate">{t("عضو منتسب", "Associate Member")}</option>
            <option value="observer">{t("عضو مراقب", "Observer Member")}</option>
            <option value="honorary">{t("عضو شرف", "Honorary Member")}</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>{t("كيف سمعت بنا؟ *", "How did you hear about us? *")}</label>
          <select required value={form.heard_about_us} style={{ colorScheme: "dark" }} onChange={(e) => handleChange("heard_about_us", e.target.value)} className={inputClass}>
            <option value="friend">{t("صديق", "Friend")}</option>
            <option value="social_media">{t("تواصل اجتماعي", "Social Media")}</option>
            <option value="website">{t("موقع إلكتروني", "Website")}</option>
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t("رقم الهاتف *", "Phone Number *")}</label>
            <input required type="tel" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+962..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t("البريد الإلكتروني *", "Email *")}</label>
            <input required type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} className={inputClass} />
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm text-gray-300">
          <input type="checkbox" checked={form.agreed_to_terms} onChange={(e) => handleChange("agreed_to_terms", e.target.checked)} className="w-4 h-4" />
          {t("بعد إطلاعي على الشروط، أوافق عليها.", "I have read and agree to the terms.")}
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-all duration-200 font-medium disabled:opacity-50">
          {submitting ? t("جاري الإرسال...", "Submitting...") : t("إرسال الطلب", "Submit")}
        </button>
      </form>
    </main>
  );
}
