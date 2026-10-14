"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

type NavLink = { key: string; href: string; hasDesc?: boolean; isRoute?: boolean };
type NavSection = { titleKey: string; links: NavLink[] };

const navSections: NavSection[] = [
  {
    titleKey: "main",
    links: [
      { key: "home", href: "#home" },
      { key: "news", href: "/news", isRoute: true },
      { key: "mediaCenter", href: "/media-center", isRoute: true },
      { key: "library", href: "/library", isRoute: true },
      { key: "articles", href: "/articles", isRoute: true },
      { key: "activities", href: "/media-center/events?type=activity", isRoute: true },
      { key: "gallery", href: "/gallery", isRoute: true },
    ],
  },
  {
    titleKey: "structure",
    links: [
      { key: "about", href: "/about", isRoute: true },
      { key: "goals", href: "/structure/goals", isRoute: true, hasDesc: true },
      { key: "director", href: "/structure/president", isRoute: true, hasDesc: true },
      { key: "secretary", href: "/structure/secretary", isRoute: true, hasDesc: true },
      { key: "highCouncil", href: "/structure/high-council", isRoute: true, hasDesc: true },
    ],
  },
  {
    titleKey: "info",
    links: [
      { key: "astroInfo", href: "#astro" },
      { key: "reference", href: "/reference", isRoute: true },
      { key: "relatedSites", href: "/related-sites", isRoute: true },
    ],
  },
  {
    titleKey: "actions",
    links: [
      { key: "affiliation", href: "/affiliation", isRoute: true },
      { key: "payments", href: "/payments", isRoute: true },
      { key: "contact", href: "/contact", isRoute: true },
    ],
  },
];

export default function Navbar({ logoTitle, logoSubtitle }: { logoTitle: string; logoSubtitle: string }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = () => {
    const next = locale === "ar" ? "en" : "ar";
    router.replace(pathname, { locale: next });
  };

  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      if (isHome) {
        const sections = ["home", "news", "goals", "director", "secretary", "high-council"];
        for (const id of [...sections].reverse()) {
          const el = document.getElementById(id);
          if (el && window.scrollY >= el.offsetTop - 120) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const handleNavClick = (link: NavLink) => {
    setMobileOpen(false);
    if (link.isRoute) {
      router.push(link.href);
      return;
    }
    const id = link.href.replace("#", "");
    if (isHome) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(`/#${id}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled || mobileOpen
          ? "backdrop-blur-xl bg-[#050816]/85 border-b border-white/10 shadow-lg shadow-blue-500/10"
          : "bg-transparent"
      }`}
    >
      <div className="flex items-center justify-between md:flex-col md:items-center md:justify-center px-4 md:px-0 py-3 md:py-5 gap-3 md:gap-4">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <img
            src="/AUASS_s-removebg-preview.png"
            alt="AUASS Logo"
            className="w-12 h-12 md:w-20 md:h-20 object-contain drop-shadow-[0_0_20px_rgba(96,165,250,0.8)] shrink-0"
          />
          <div className="leading-snug min-w-0 hidden sm:block">
            <p className="text-sm md:text-lg font-bold text-white tracking-wide truncate">{logoTitle}</p>
            <p className="text-xs md:text-sm text-gray-400 truncate">{logoSubtitle}</p>
          </div>

          <div className="hidden md:flex"><ThemeToggle /></div>
          <button
            onClick={switchLocale}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all duration-200 text-sm font-medium text-gray-300 hover:text-white"
          >
            <span className="text-base">🌐</span>
            <span>{locale === "ar" ? "EN" : "AR"}</span>
          </button>
        </div>

        {/* أزرار الموبايل: اللغة + الهامبرغر */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={switchLocale}
            className="flex items-center gap-1 px-3 py-2 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-gray-300"
          >
            🌐 {locale === "ar" ? "EN" : "AR"}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg border border-white/10 bg-white/5 text-gray-300"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* قائمة سطح المكتب */}
        <div className="hidden md:flex gap-3">
          {navSections.map((section) => (
            <div key={section.titleKey} className="relative group">
              <button className="px-5 py-2 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 flex items-center gap-2 text-gray-300 hover:text-white hover:bg-white/5 border border-white/10 hover:border-blue-500/40 hover:shadow-[0_0_12px_rgba(59,130,246,0.2)]">
                {t(section.titleKey)}
                <span className="transition-transform duration-200 group-hover:rotate-180 inline-block">▾</span>
              </button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-64 pt-2 z-50 opacity-0 pointer-events-none translate-y-2 group-hover:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 transition-all duration-200 ease-out">
                <div className="w-full rounded-2xl border border-white/10 bg-[#050816]/97 backdrop-blur-xl shadow-2xl shadow-black/50 overflow-hidden">
                  <div className="p-2 flex flex-col gap-1">
                    {section.links.map((link) => {
                      const id = link.href.replace("#", "").replace("/", "");
                      const isActive = isHome && activeSection === id;
                      return (
                        <button
                          key={link.key}
                          onClick={() => handleNavClick(link)}
                          className={`w-full text-start px-4 py-3 rounded-xl text-sm transition-all duration-200 border ${
                            isActive
                              ? "text-blue-300 bg-blue-500/15 border-blue-500/30"
                              : "text-gray-300 hover:text-white hover:bg-white/8 border-transparent hover:border-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? "bg-blue-400" : "bg-white/20"}`} />
                            <span className="font-medium">{t(link.key)}</span>
                          </div>
                          {link.hasDesc && <p className="text-xs mt-1 ms-3.5 text-gray-500">{t(`${link.key}Desc`)}</p>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* قائمة الموبايل المنسدلة (كاملة الشاشة) */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#050816] max-h-[calc(100dvh-72px)] overflow-y-auto">
          {navSections.map((section) => (
            <div key={section.titleKey} className="border-b border-white/5">
              <button
                onClick={() => setMobileExpanded(mobileExpanded === section.titleKey ? null : section.titleKey)}
                className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold text-gray-200"
              >
                {t(section.titleKey)}
                <span className={`transition-transform duration-200 ${mobileExpanded === section.titleKey ? "rotate-180" : ""}`}>▾</span>
              </button>
              {mobileExpanded === section.titleKey && (
                <div className="px-3 pb-3 flex flex-col gap-1">
                  {section.links.map((link) => (
                    <button
                      key={link.key}
                      onClick={() => handleNavClick(link)}
                      className="text-start px-4 py-3.5 rounded-xl text-sm text-gray-300 hover:bg-white/5 active:bg-white/10"
                    >
                      {t(link.key)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
