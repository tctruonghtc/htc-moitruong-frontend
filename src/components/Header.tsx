"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, ChevronDown, Box, Activity } from "lucide-react";

const simSubItems = [
  {
    href: "/thu-vien-3d",
    label: "Thư viện 3D",
    desc: "26 mẫu công trình BIM LOD 300",
    Icon: Box,
  },
  {
    href: "/mo-phong",
    label: "Mô phỏng 4D",
    desc: "6 phòng thí nghiệm mô phỏng thực tế",
    Icon: Activity,
  },
];

type NavEntry =
  | { kind: "link"; href: string; label: string; externalZone?: boolean }
  | { kind: "dropdown"; label: string };

const navEntries: NavEntry[] = [
  { kind: "link", href: "/", label: "Trang chủ" },
  { kind: "link", href: "/dich-vu", label: "Dịch vụ" },
  { kind: "link", href: "/tracuu", label: "Tra cứu Hồ sơ", externalZone: true },
  { kind: "dropdown", label: "3D & Mô phỏng" },
  { kind: "link", href: "/nghien-cuu-khoa-hoc", label: "Nghiên cứu" },
  { kind: "link", href: "/gioi-thieu", label: "Về chúng tôi" },
  { kind: "link", href: "/#news", label: "Tin tức" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || "/";

  const isSimActive =
    pathname === "/thu-vien-3d" ||
    pathname.startsWith("/thu-vien-3d/") ||
    pathname === "/mo-phong" ||
    pathname.startsWith("/mo-phong/");

  function isActiveLink(href: string): boolean {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSimOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSimOpen(false);
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glassmorphism">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0"
          onClick={() => {
            setOpen(false);
            setSimOpen(false);
          }}
        >
          <Image
            src="/logo-htc.png"
            alt="Logo HTC Môi Trường"
            width={40}
            height={40}
            priority
            className="w-10 h-10 md:w-11 md:h-11 object-contain"
          />
          <span className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-700 to-accent-600 whitespace-nowrap">
            HTC Môi Trường
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-[14px] xl:text-[15px] font-medium text-slate-700 whitespace-nowrap">
          {navEntries.map((entry) => {
            if (entry.kind === "dropdown") {
              return (
                <div
                  key="sim-dropdown"
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setSimOpen(true)}
                  onMouseLeave={() => setSimOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={simOpen}
                    aria-haspopup="menu"
                    onClick={() => setSimOpen((v) => !v)}
                    className={`flex items-center gap-1 transition-colors py-1 cursor-pointer ${
                      isSimActive
                        ? "text-brand-600 font-semibold"
                        : "hover:text-brand-600"
                    }`}
                  >
                    <span>{entry.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        simOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {simOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full pt-2 w-72 z-50"
                    >
                      <div className="rounded-2xl border border-slate-200/80 bg-white/98 backdrop-blur-lg shadow-xl shadow-slate-900/10 p-2">
                        {simSubItems.map(({ href, label, desc, Icon }) => {
                          const subActive = isActiveLink(href);
                          return (
                            <Link
                              key={href}
                              href={href}
                              role="menuitem"
                              onClick={() => setSimOpen(false)}
                              className={`flex items-start gap-3 rounded-xl px-3.5 py-3 transition-colors ${
                                subActive
                                  ? "bg-brand-50 text-brand-700"
                                  : "hover:bg-slate-50 text-slate-800"
                              }`}
                            >
                              <div
                                className={`mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                  subActive
                                    ? "bg-brand-100 text-brand-700"
                                    : "bg-slate-100 text-brand-600"
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold leading-tight">
                                  {label}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5 whitespace-normal leading-snug">
                                  {desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const active = isActiveLink(entry.href);
            const cls = active
              ? "text-brand-600 font-semibold transition-colors"
              : "hover:text-brand-600 transition-colors";
            return entry.externalZone ? (
              <a key={entry.href + entry.label} href={entry.href} className={cls}>
                {entry.label}
              </a>
            ) : (
              <Link key={entry.href + entry.label} href={entry.href} className={cls}>
                {entry.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/lien-he"
            className="hidden lg:flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/30 font-semibold whitespace-nowrap"
          >
            Tư vấn ngay
          </Link>

          {/* Nút mở menu mobile / tablet */}
          <button
            type="button"
            className="lg:hidden w-11 h-11 rounded-full flex items-center justify-center border border-slate-200 bg-white/80 text-slate-800"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Panel menu mobile / tablet */}
      <div
        className={`lg:hidden border-t border-white/30 bg-white/95 backdrop-blur-lg transition-all duration-300 overflow-hidden ${
          open ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="px-6 py-4 flex flex-col gap-1">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className={
              isActiveLink("/")
                ? "py-2.5 px-3 rounded-xl font-semibold text-brand-700 bg-brand-50/70 transition-colors"
                : "py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            }
          >
            Trang chủ
          </Link>
          <Link
            href="/dich-vu"
            onClick={() => setOpen(false)}
            className={
              isActiveLink("/dich-vu")
                ? "py-2.5 px-3 rounded-xl font-semibold text-brand-700 bg-brand-50/70 transition-colors"
                : "py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            }
          >
            Dịch vụ
          </Link>
          <a
            href="/tracuu"
            onClick={() => setOpen(false)}
            className="py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
          >
            Tra cứu Hồ sơ
          </a>

          <div className="my-1 px-3 py-2 rounded-xl bg-slate-50/90 border border-slate-100">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              3D &amp; Mô phỏng
            </div>
            <div className="flex flex-col gap-1">
              {simSubItems.map(({ href, label, Icon }) => (
                <Link
                  key={"m-" + href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={
                    isActiveLink(href)
                      ? "flex items-center gap-2.5 py-2 px-2.5 rounded-lg font-semibold text-brand-700 bg-brand-50/80 transition-colors"
                      : "flex items-center gap-2.5 py-2 px-2.5 rounded-lg font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                  }
                >
                  <Icon className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/nghien-cuu-khoa-hoc"
            onClick={() => setOpen(false)}
            className={
              isActiveLink("/nghien-cuu-khoa-hoc")
                ? "py-2.5 px-3 rounded-xl font-semibold text-brand-700 bg-brand-50/70 transition-colors"
                : "py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            }
          >
            Nghiên cứu
          </Link>
          <Link
            href="/gioi-thieu"
            onClick={() => setOpen(false)}
            className={
              isActiveLink("/gioi-thieu")
                ? "py-2.5 px-3 rounded-xl font-semibold text-brand-700 bg-brand-50/70 transition-colors"
                : "py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            }
          >
            Về chúng tôi
          </Link>
          <Link
            href="/#news"
            onClick={() => setOpen(false)}
            className="py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
          >
            Tin tức
          </Link>
          <Link
            href="/lien-he"
            onClick={() => setOpen(false)}
            className={
              isActiveLink("/lien-he")
                ? "py-2.5 px-3 rounded-xl font-semibold text-brand-700 bg-brand-50/70 transition-colors"
                : "py-2.5 px-3 rounded-xl font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            }
          >
            Liên hệ
          </Link>
          <a
            href="tel:0965151040"
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 bg-brand-600 text-white font-semibold py-3 rounded-full"
          >
            <Phone className="w-4 h-4" />
            Gọi 0965.151.040
          </a>
        </nav>
      </div>
    </header>
  );
}
