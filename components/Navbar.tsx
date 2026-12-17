"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Calendar, ChevronDown, Menu, X as CloseIcon } from "lucide-react";
import { CAL_LINK } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";

const SERVICES = [
  { label: "AI Receptionist", href: "/ai-receptionist" },
  { label: "Specialty Clinics (11 Verticals)", href: "/clinics" },
  { label: "EMR & PMS Integrations", href: "/integrations" },
  { label: "Database Reactivation", href: "/database-reactivation" },
  { label: "Website Building", href: "/website-building" },
];
const COMPANY = [
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Help & Support", href: "/#faq" },
  { label: "Careers", href: "/careers" },
];

type MenuType = "services" | "company" | null;

const linkFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
const dropdownItem =
  "px-4 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-gray-800 hover:text-brand-600 dark:hover:text-white transition-colors text-sm font-medium";
const dropdownPanel =
  "absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-white/80 dark:border-white/10 rounded-2xl shadow-[0_18px_40px_-16px_rgba(124,58,237,0.35)] dark:shadow-xl overflow-hidden p-1.5 transition-all duration-150 before:absolute before:-top-3 before:left-0 before:right-0 before:h-3 before:content-['']";

/** Inline single-stroke Lineicons Profile icon (zero external font/CDN dependency). */
function LineiconsProfileIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4.2" />
      <path d="M4.5 20.2c.9-3.9 3.8-6 7.5-6s6.6 2.1 7.5 6" />
    </svg>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [desktopMenu, setDesktopMenu] = useState<MenuType>(null);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileCompanyOpen, setMobileCompanyOpen] = useState(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const companyRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
    setDesktopMenu(null);
  }, [pathname]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const t = event.target as Node;
      if (!servicesRef.current?.contains(t) && !companyRef.current?.contains(t)) {
        setDesktopMenu(null);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDesktopMenu(null);
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleMouseEnter = (menu: MenuType) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setDesktopMenu(menu);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setDesktopMenu(null);
    }, 150);
  };

  const isServiceActive = SERVICES.some((s) => pathname.startsWith(s.href));
  const isCompanyActive = ["/blog", "/about", "/careers", "/contact"].some((p) => pathname.startsWith(p));
  const activeText = "text-brand-600 dark:text-brand-400 font-semibold";

  return (
    <header className="fixed top-[calc(1rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-7xl z-50 transition-all duration-300">
      <nav
        aria-label="Main"
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_10px_30px_-12px_rgba(124,58,237,0.35)] dark:shadow-lg dark:shadow-black/20 rounded-full px-4 sm:px-6 h-16 flex items-center justify-between transition-colors duration-300"
      >
        <Link
          href="/"
          className="flex items-center space-x-2.5 shrink-0 group"
          aria-label="Pyrexx AI Home"
          onClick={() => setIsOpen(false)}
        >
          <div className="relative w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
            <Image
              src="/logo.png"
              alt="Pyrexx AI Logo"
              fill
              sizes="32px"
              quality={100}
              priority
              className="object-cover z-10"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <Bot className="text-white w-5 h-5 absolute z-0" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap">Pyrexx AI</span>
        </Link>

        <div className="hidden lg:flex items-center space-x-3 xl:space-x-5 text-sm font-medium text-gray-600 dark:text-gray-300">
          <div
            className="relative"
            ref={servicesRef}
            onMouseEnter={() => handleMouseEnter("services")}
            onMouseLeave={handleMouseLeave}
          >
            <button
              type="button"
              id="services-menu-trigger"
              onClick={() => setDesktopMenu(desktopMenu === "services" ? null : "services")}
              aria-expanded={desktopMenu === "services"}
              aria-haspopup="true"
              aria-controls="services-dropdown"
              className={`flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition-colors py-2 whitespace-nowrap ${linkFocus} rounded px-1 ${
                isServiceActive ? activeText : ""
              }`}
            >
              Solutions{" "}
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 transition-transform duration-200 ${desktopMenu === "services" ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id="services-dropdown"
              role="menu"
              aria-labelledby="services-menu-trigger"
              className={`${dropdownPanel} w-64 ${
                desktopMenu === "services"
                  ? "opacity-100 visible translate-y-0 pointer-events-auto"
                  : "opacity-0 invisible translate-y-2 pointer-events-none"
              }`}
            >
              <div className="flex flex-col">
                {SERVICES.map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    role="menuitem"
                    onClick={() => setDesktopMenu(null)}
                    className={dropdownItem}
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link
            href="/pricing"
            className={`hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap ${linkFocus} rounded px-2 py-1 ${
              pathname === "/pricing" ? activeText : ""
            }`}
          >
            Pricing
          </Link>

          <Link
            href="/#how-it-works"
            className={`hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap ${linkFocus} rounded px-2 py-1`}
          >
            How it Works
          </Link>

          <div
            className="relative"
            ref={companyRef}
            onMouseEnter={() => handleMouseEnter("company")}
            onMouseLeave={handleMouseLeave}
          >
            <button
              type="button"
              id="company-menu-trigger"
              onClick={() => setDesktopMenu(desktopMenu === "company" ? null : "company")}
              aria-expanded={desktopMenu === "company"}
              aria-haspopup="true"
              aria-controls="company-dropdown"
              className={`flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition-colors py-2 whitespace-nowrap ${linkFocus} rounded px-1 ${
                isCompanyActive ? activeText : ""
              }`}
            >
              Company{" "}
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 transition-transform duration-200 ${desktopMenu === "company" ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id="company-dropdown"
              role="menu"
              aria-labelledby="company-menu-trigger"
              className={`${dropdownPanel} w-48 ${
                desktopMenu === "company"
                  ? "opacity-100 visible translate-y-0 pointer-events-auto"
                  : "opacity-0 invisible translate-y-2 pointer-events-none"
              }`}
            >
              <div className="flex flex-col">
                {COMPANY.map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    role="menuitem"
                    onClick={() => setDesktopMenu(null)}
                    className={dropdownItem}
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <a
            href="https://app.pyrexxai.com"
            target="_blank"
            rel="noopener noreferrer"
            className={`hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap ${linkFocus} rounded px-2 py-1`}
          >
            Client Login
          </a>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Desktop Theme Toggle + Divider */}
          <div className="hidden lg:flex items-center gap-2.5">
            <ThemeToggle />
            <div className="h-4 w-[1px] bg-gray-200 dark:bg-gray-800 my-auto" aria-hidden="true" />
          </div>

          {/* Desktop Left White Pill: Book a Demo */}
          <Link
            href={CAL_LINK}
            className={`hidden lg:inline-flex items-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 px-4 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${linkFocus}`}
          >
            Book a Demo
          </Link>

          {/* Desktop Right Blue Pill: Dashboard + Lineicons Profile Icon */}
          <Link
            href="/dashboard"
            className={`hidden lg:inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-4 xl:px-5 py-2 rounded-full text-sm font-semibold transition-all shadow-[0_8px_18px_-8px_rgba(124,58,237,0.67)] hover:-translate-y-0.5 whitespace-nowrap ${linkFocus}`}
          >
            <LineiconsProfileIcon className="w-4 h-4 shrink-0" />
            Dashboard
          </Link>

          {/* Mobile/Tablet Blue Dashboard Pill (Replaces Top-Bar Theme Toggle) */}
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className={`inline-flex lg:hidden items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shadow-[0_8px_18px_-8px_rgba(124,58,237,0.67)] whitespace-nowrap ${linkFocus}`}
          >
            <LineiconsProfileIcon className="w-3.5 h-3.5 shrink-0" />
            Dashboard
          </Link>

          <button
            type="button"
            className={`lg:hidden p-2 text-gray-600 dark:text-gray-300 ${linkFocus} rounded-lg active:bg-gray-100 dark:active:bg-gray-800`}
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <CloseIcon className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed top-[calc(6rem+env(safe-area-inset-top))] left-3 right-3 sm:left-4 sm:right-4 bg-white/95 dark:bg-gray-950/95 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[0_24px_60px_-20px_rgba(124,58,237,0.4)] dark:shadow-2xl rounded-3xl p-5 flex flex-col space-y-3 lg:hidden z-40 max-h-[calc(100dvh-7rem)] overflow-y-auto transition-all duration-200 ease-out ${
          isOpen ? "opacity-100 visible translate-y-0 scale-100" : "opacity-0 invisible -translate-y-2 scale-[0.98] pointer-events-none"
        }`}
      >
        <div className="py-2 border-b border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
            className="flex items-center justify-between w-full text-gray-900 dark:text-white text-base font-semibold py-1"
          >
            Solutions{" "}
            <ChevronDown
              aria-hidden="true"
              className={`w-5 h-5 transition-transform duration-200 ${mobileServicesOpen ? "rotate-180" : ""}`}
            />
          </button>
          {mobileServicesOpen && (
            <div className="flex flex-col space-y-2.5 mt-3 pl-3">
              {SERVICES.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setIsOpen(false)}
                  className="text-gray-600 dark:text-gray-400 font-medium text-sm py-1"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/pricing"
          onClick={() => setIsOpen(false)}
          className="text-gray-900 dark:text-white text-base font-semibold py-2 border-b border-gray-100 dark:border-gray-800"
        >
          Pricing
        </Link>

        <Link
          href="/#how-it-works"
          onClick={() => setIsOpen(false)}
          className="text-gray-900 dark:text-white text-base font-semibold py-2 border-b border-gray-100 dark:border-gray-800"
        >
          How it Works
        </Link>

        <div className="py-2 border-b border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={() => setMobileCompanyOpen(!mobileCompanyOpen)}
            className="flex items-center justify-between w-full text-gray-900 dark:text-white text-base font-semibold py-1"
          >
            Company{" "}
            <ChevronDown
              aria-hidden="true"
              className={`w-5 h-5 transition-transform duration-200 ${mobileCompanyOpen ? "rotate-180" : ""}`}
            />
          </button>
          {mobileCompanyOpen && (
            <div className="flex flex-col space-y-2.5 mt-3 pl-3">
              {COMPANY.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setIsOpen(false)}
                  className="text-gray-600 dark:text-gray-400 font-medium text-sm py-1"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <a
          href="https://app.pyrexxai.com"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setIsOpen(false)}
          className="text-gray-900 dark:text-white text-base font-semibold py-2 border-b border-gray-100 dark:border-gray-800"
        >
          Client Login
        </a>

        {/* Theme Switcher migrated inside Mobile Drawer */}
        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
          <span className="text-gray-900 dark:text-white text-base font-semibold">Theme Appearance</span>
          <ThemeToggle />
        </div>

        <div className="pt-3 grid grid-cols-2 gap-3">
          <a
            href="https://app.pyrexxai.com/signup"
            onClick={() => setIsOpen(false)}
            className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white py-3 rounded-full text-center font-bold text-xs flex items-center justify-center"
          >
            Get Started
          </a>
          <Link
            href={CAL_LINK}
            onClick={() => setIsOpen(false)}
            className="bg-brand-600 text-white py-3 rounded-full text-center font-bold text-xs shadow-[0_8px_18px_-8px_rgba(124,58,237,0.67)] flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-4 h-4" aria-hidden="true" /> Book a Demo
          </Link>
        </div>
      </div>
    </header>
  );
}