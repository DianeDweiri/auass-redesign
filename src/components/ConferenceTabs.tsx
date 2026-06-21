"use client";

import { useState } from "react";
import type {
  Organizer,
  ConferenceTheme,
  ConferenceAudience,
  ConferenceDate,
  ConferenceContact,
  CommitteeMember,
} from "@/lib/conferences";

type Props = {
  locale: string;
  organizers: Organizer[];
  themes: ConferenceTheme[];
  audiences: ConferenceAudience[];
  dates: ConferenceDate[];
  contacts: ConferenceContact[];
  scientificCommittee: CommitteeMember[];
  organizingCommittee: CommitteeMember[];
};

export default function ConferenceTabs({
  locale,
  organizers,
  themes,
  audiences,
  dates,
  contacts,
  scientificCommittee,
  organizingCommittee,
}: Props) {
  const tabs = [
    { key: "organizers", label: locale === "ar" ? "المنظمون" : "Organizers", show: organizers.length > 0 },
    { key: "themes", label: locale === "ar" ? "محاور المؤتمر" : "Conference Themes", show: themes.length > 0 },
    { key: "audiences", label: locale === "ar" ? "الفئات المستهدفة" : "Target Audience", show: audiences.length > 0 },
    { key: "dates", label: locale === "ar" ? "تواريخ مهمة" : "Important Dates", show: dates.length > 0 },
    { key: "contacts", label: locale === "ar" ? "تواصل معنا" : "Contact Us", show: contacts.length > 0 },
    {
      key: "committee",
      label: locale === "ar" ? "اللجان" : "Committees",
      show: scientificCommittee.length > 0 || organizingCommittee.length > 0,
    },
  ].filter((tab) => tab.show);

  const [activeTab, setActiveTab] = useState(tabs[0]?.key ?? "");

  if (tabs.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex flex-wrap gap-2 mb-8 border-b border-white/10 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "organizers" && (
        <div className="grid sm:grid-cols-3 gap-4">
          {organizers.map((org) => {
            const name = locale === "ar" ? org.name_ar : org.name_en;
            const desc = locale === "ar" ? org.description_ar : org.description_en;
            return (
              <div key={org.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
                {org.logo_url && <img src={org.logo_url} alt={name} className="w-16 h-16 object-contain mb-3" />}
                <h3 className="font-semibold text-sm mb-2">{name}</h3>
                {desc && <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "themes" && (
        <div className="space-y-4">
          {themes.map((theme) => {
            const title = locale === "ar" ? theme.title_ar : theme.title_en;
            const desc = locale === "ar" ? theme.description_ar : theme.description_en;
            return (
              <div key={theme.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
                <h3 className="font-semibold mb-2">{title}</h3>
                {desc && <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "audiences" && (
        <div className="grid sm:grid-cols-2 gap-4">
          {audiences.map((aud) => {
            const title = locale === "ar" ? aud.title_ar : aud.title_en;
            const desc = locale === "ar" ? aud.description_ar : aud.description_en;
            return (
              <div key={aud.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
                <h3 className="font-semibold text-sm mb-2">{title}</h3>
                {desc && <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "dates" && (
        <div className="space-y-3">
          {dates.map((d) => (
            <div key={d.id} className="flex justify-between p-4 rounded-xl border border-white/10 bg-white/5">
              <span className="font-medium text-sm">{locale === "ar" ? d.label_ar : d.label_en}</span>
              <span className="text-blue-400 text-sm">{locale === "ar" ? d.date_text_ar : d.date_text_en}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "contacts" && (
        <div className="grid sm:grid-cols-2 gap-4">
          {contacts.map((c) => (
            <div key={c.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
              <h3 className="font-semibold text-sm mb-2">{locale === "ar" ? c.name_ar : c.name_en}</h3>
              {c.phone && <p className="text-xs text-gray-400">📞 {c.phone}</p>}
              {c.email && (
                <a href={`mailto:${c.email}`} className="text-xs text-blue-400 hover:text-blue-300">
                  ✉️ {c.email}
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === "committee" && (
        <div className="grid sm:grid-cols-2 gap-8">
          {scientificCommittee.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4">{locale === "ar" ? "اللجنة العلمية" : "Scientific Committee"}</h3>
              <ul className="space-y-2">
                {scientificCommittee.map((m) => (
                  <li key={m.id} className="text-sm text-gray-300 p-2 rounded-lg bg-white/5">
                    {locale === "ar" ? m.name_ar : m.name_en}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {organizingCommittee.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4">{locale === "ar" ? "اللجنة التنظيمية" : "Organizing Committee"}</h3>
              <ul className="space-y-2">
                {organizingCommittee.map((m) => (
                  <li key={m.id} className="text-sm text-gray-300 p-2 rounded-lg bg-white/5">
                    {locale === "ar" ? m.name_ar : m.name_en}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
