"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Box,
  Check,
  CloudRain,
  Copy,
  Cpu,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Search,
  ShieldCheck,
  Waves,
  Wind,
  X,
} from "lucide-react";
import SimStudioModal from "@/components/SimStudioModal";
import EmailActionLink from "@/components/EmailActionLink";
import {
  SIMULATION_DOMAINS,
  SIMULATION_MODULES,
  type SimDomain,
  type SimModule,
} from "@/data/simulations";
import { siteConfig } from "@/lib/site";

function getStudioPath(code: string, scIdx = 1): string | null {
  if (code === "HTC-SIM-WWTP-01") {
    const mapWwtp: Record<number, string> = {
      1: "normal",
      2: "shock",
      3: "failure",
      4: "optimized",
    };
    return `/mo-phong/xlnt?sc=${mapWwtp[scIdx] ?? "normal"}`;
  }
  if (code === "HTC-SIM-APCD-01") {
    const mapApcd: Record<number, string> = {
      1: "normal",
      2: "gac_breakthrough",
      3: "scrubber_fault",
      4: "rto_retrofit",
    };
    return `/mo-phong/xlkt?sc=${mapApcd[scIdx] ?? "normal"}`;
  }
  if (code === "HTC-SIM-AIR-01") {
    const mapAir: Record<number, string> = {
      1: "normal",
      2: "low_stack",
      3: "apcd_fault",
      4: "aloha_leak",
    };
    return `/mo-phong/htxlkt?sc=${mapAir[scIdx] ?? "normal"}`;
  }
  if (code === "HTC-SIM-WATER-RIVER") {
    const mapRiver: Record<number, string> = {
      1: "dry_normal",
      2: "tidal_reverse",
      3: "raw_spill",
      4: "wet_quota",
    };
    return `/mo-phong/song?sc=${mapRiver[scIdx] ?? "dry_normal"}`;
  }
  if (code === "HTC-SIM-WATER-SEA") {
    const mapCoastal: Record<number, string> = {
      1: "oil_free",
      2: "oil_neba",
      3: "thermal_3d",
      4: "salinity_wedge",
    };
    return `/mo-phong/bien?sc=${mapCoastal[scIdx] ?? "oil_free"}`;
  }
  if (code === "HTC-SIM-FLOOD-01") {
    const mapFlood: Record<number, string> = {
      1: "rain_10yr",
      2: "rain_50yr_tide",
      3: "climate_2050",
      4: "htc_mitigation",
    };
    return `/mo-phong/ngap-lut?sc=${mapFlood[scIdx] ?? "rain_10yr"}`;
  }
  return null;
}

type DomainFilter = SimDomain | "ALL";

const SIM_THUMBS: Record<string, string> = {
  "HTC-SIM-WWTP-01": "/mo-phong/thumbs/xlnt.webp",
  "HTC-SIM-APCD-01": "/mo-phong/thumbs/xlkt.webp",
  "HTC-SIM-WATER-RIVER": "/mo-phong/thumbs/song.webp",
  "HTC-SIM-WATER-SEA": "/mo-phong/thumbs/bien.webp",
  "HTC-SIM-AIR-01": "/mo-phong/thumbs/htxlkt.webp",
  "HTC-SIM-FLOOD-01": "/mo-phong/thumbs/ngap-lut.webp",
};

function ModulePreviewArtwork({ mod }: { mod: SimModule }) {
  const icon =
    mod.domain === "PROCESS" ? (
      <Cpu className="w-5 h-5 text-emerald-300" />
    ) : mod.domain === "WATER" ? (
      <Waves className="w-5 h-5 text-sky-300" />
    ) : mod.domain === "AIR" ? (
      <Wind className="w-5 h-5 text-amber-300" />
    ) : (
      <CloudRain className="w-5 h-5 text-cyan-300" />
    );

  const thumbUrl = SIM_THUMBS[mod.code];

  return (
    <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden p-3.5 flex flex-col justify-between">
      {thumbUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={thumbUrl}
          alt={`${mod.code} — ${mod.title}`}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      )}

      {/* Top/Bottom Gradient Scrims for crisp badge contrast over real 4D captures */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.68) 0%, rgba(2,6,23,0.06) 38%, rgba(2,6,23,0.10) 62%, rgba(2,6,23,0.78) 100%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-sm border border-white/20 text-xs font-bold text-white shadow">
          {icon}
          {mod.domainLabel}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/95 text-white text-[11px] font-bold shadow">
          4 Kịch bản 4D
        </span>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[11px] font-mono text-sky-200 bg-slate-950/80 border border-white/10 px-2 py-0.5 rounded">
          {mod.code}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600/95 text-white text-xs font-semibold shadow group-hover:bg-brand-500 transition-colors">
          <Play className="w-3.5 h-3.5 fill-current" />
          Chạy Demo 4D
        </span>
      </div>
    </div>
  );
}

export default function SimShowroomClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<DomainFilter>("ALL");
  const [activeMod, setActiveMod] = useState<SimModule | null>(null);
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(1);
  const [ctaMod, setCtaMod] = useState<SimModule | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let timerId: number | null = null;
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("sim");
      const sc = Number(params.get("sc") ?? "1");
      if (code) {
        const hit = SIMULATION_MODULES.find(
          (m) => m.code.toUpperCase() === code.trim().toUpperCase()
        );
        if (hit) {
          const validSc = sc >= 1 && sc <= hit.scenarios.length ? sc : 1;
          const studioPath = getStudioPath(hit.code, validSc);
          if (studioPath) {
            router.replace(studioPath);
          } else {
            timerId = window.setTimeout(() => {
              setActiveMod(hit);
              setActiveScenarioIdx(validSc);
            }, 0);
          }
        }
      }
    } catch {
      // ignore
    }
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeStudio();
        setCtaMod(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SIMULATION_MODULES.filter((m) => {
      if (domain !== "ALL" && m.domain !== domain) return false;
      if (q) {
        const hay = `${m.code} ${m.title} ${m.subtitle} ${m.qcvn} ${m.engines.join(" ")} ${m.scenarios.map((s) => s.name).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, domain]);

  function openStudio(mod: SimModule, scIdx = 1) {
    const studioPath = getStudioPath(mod.code, scIdx);
    if (studioPath) {
      router.push(studioPath);
      return;
    }
    setActiveMod(mod);
    setActiveScenarioIdx(scIdx);
    try {
      window.history.replaceState(
        null,
        "",
        `?sim=${encodeURIComponent(mod.code)}&sc=${scIdx}`
      );
    } catch {
      // ignore
    }
  }

  function closeStudio() {
    setActiveMod(null);
    try {
      window.history.replaceState(null, "", "/mo-phong");
    } catch {
      // ignore
    }
  }

  function handleScenarioChange(idx: number) {
    setActiveScenarioIdx(idx);
    if (activeMod) {
      try {
        window.history.replaceState(
          null,
          "",
          `?sim=${encodeURIComponent(activeMod.code)}&sc=${idx}`
        );
      } catch {
        // ignore
      }
    }
  }

  async function copySimLink(code: string, scIndex = 1) {
    const studioPath = getStudioPath(code, scIndex);
    const url = studioPath
      ? `${siteConfig.url}${studioPath}`
      : `${siteConfig.url}/mo-phong?sim=${encodeURIComponent(code)}&sc=${scIndex}`;
    const key = `${code}-${scIndex}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // ignore clipboard restriction
    }
  }

  return (
    <section id="mo-phong-grid" className="py-12 md:py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Featured 6-Module 4D Lab Banner (Balanced 3x2 Grid) */}
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-slate-900 via-brand-900 to-accent-900 p-6 sm:p-7 text-white shadow-xl border border-slate-800 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-2.5">
                Phòng Thí nghiệm 4D · 6 Chuyên đề Đồng bộ 3 Chế độ
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mb-1.5 leading-snug">
                Trải nghiệm Trực tiếp 6 Phòng Thí nghiệm Mô phỏng 4D Thực tế
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Mỗi chuyên đề đều hỗ trợ <b>(1) Mô hình 3D / BIM LOD 300 xoay 360°</b>, <b>(2) Bản đồ Vệ tinh / SCADA–CFD 4D</b>, <b>(3) Chế độ Song song đồng bộ</b>, Tham số Chuyên gia và Trình chiếu Toàn màn hình.
              </p>
            </div>
            <div className="text-xs font-mono text-emerald-300/90 shrink-0 bg-slate-950/40 px-3 py-1.5 rounded-full border border-white/10">
              6/6 Studio 4D Đã Sẵn sàng
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                {
                  href: "/mo-phong/xlnt",
                  title: "1. Trạm XLNT 4D",
                  sub: "BIM 3D thật · BioWin / ASM2d",
                  icon: Cpu,
                  iconCls: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
                },
                {
                  href: "/mo-phong/xlkt",
                  title: "2. HTXLKT & CFD 3D",
                  sub: "BIM 3D thật · OpenFOAM / PSDM",
                  icon: Wind,
                  iconCls: "bg-teal-500/20 text-teal-300 border-teal-400/30",
                },
                {
                  href: "/mo-phong/song",
                  title: "3. Lan truyền Sông 2D",
                  sub: "Sông Sài Gòn · Vệ tinh & 3D",
                  icon: Waves,
                  iconCls: "bg-sky-500/20 text-sky-300 border-sky-400/30",
                },
                {
                  href: "/mo-phong/bien",
                  title: "4. Cửa sông & Biển 3D",
                  sub: "Vịnh Gành Rái · 3 Tầng Sigma",
                  icon: Layers,
                  iconCls: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30",
                },
                {
                  href: "/mo-phong/htxlkt",
                  title: "5. Khí thải & Sự cố ALOHA",
                  sub: "AERMOD · Vệt khói 24h",
                  icon: Play,
                  iconCls: "bg-amber-500/20 text-amber-300 border-amber-400/30",
                },
                {
                  href: "/mo-phong/ngap-lut",
                  title: "6. Ngập lụt 2D/3D & BĐKH",
                  sub: "Thảo Điền · DEM & HEC-RAS",
                  icon: CloudRain,
                  iconCls: "bg-indigo-500/20 text-indigo-300 border-indigo-400/30",
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 hover:border-white/35 px-4 py-3 flex items-center gap-3 transition-all"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.iconCls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-300 truncate">
                      {item.sub}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">6 Mô hình 4D</div>
              <div className="text-xs text-slate-500">XLNT, XLKT, Nước, Khí, Lũ</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">24 Kịch bản</div>
              <div className="text-xs text-slate-500">Chuẩn · Quá tải · Sự cố · Tối ưu</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">100% Chuẩn QCVN</div>
              <div className="text-xs text-slate-500">QCVN 40/19/08/10/05 &amp; TT76</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">20+ Bộ giải</div>
              <div className="text-xs text-slate-500">BioWin, Delft3D, MIKE+, AERMOD</div>
            </div>
          </div>
        </div>

        {/* Sticky Filter Bar */}
        <div className="sticky top-[74px] z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo mô hình, bộ giải (BioWin, Delft3D, MIKE+, AERMOD, HEC-RAS, ALOHA, QCVN...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-500 text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {SIMULATION_DOMAINS.map((d) => (
              <button
                key={d.code}
                type="button"
                onClick={() => setDomain(d.code)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  domain === d.code
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {d.short}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-slate-500 lg:px-2 text-right whitespace-nowrap">
            Hiển thị <span className="text-brand-700 font-bold">{filtered.length}</span> /{" "}
            {SIMULATION_MODULES.length}
          </div>
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-medium mb-4">
              Không tìm thấy mô hình mô phỏng phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDomain("ALL");
              }}
              className="px-5 py-2.5 rounded-full bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((mod) => (
              <article
                key={mod.code}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brand-300 transition-all duration-300 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => openStudio(mod, 1)}
                  className="group w-full text-left focus:outline-none"
                >
                  <ModulePreviewArtwork mod={mod} />
                </button>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between text-xs font-bold text-brand-700 mb-1.5">
                    <span>{mod.qcvn}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 leading-snug mb-1.5">
                    {mod.title}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 mb-3">
                    {mod.subtitle}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {mod.description}
                  </p>

                  {/* Engine Chips */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {mod.engines.map((eng) => (
                      <span
                        key={eng}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700"
                      >
                        {eng}
                      </span>
                    ))}
                  </div>

                  {/* Quick Scenario Jump Pills */}
                  <div className="mb-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Mở nhanh kịch bản:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {mod.scenarios.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => openStudio(mod, sc.index)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 text-[11.5px] font-semibold text-slate-700 hover:text-brand-800 text-left transition-colors truncate"
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              sc.status === "DAT"
                                ? "bg-emerald-500"
                                : sc.status === "CANH_BAO"
                                ? "bg-amber-500"
                                : "bg-rose-500"
                            }`}
                          />
                          <span className="truncate">{sc.shortName}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openStudio(mod, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Mở Mô phỏng 4D
                    </button>
                    <button
                      type="button"
                      onClick={() => setCtaMod(mod)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-accent-50 hover:bg-accent-100 text-accent-900 border border-accent-200 text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors"
                    >
                      Chạy theo Dự án
                    </button>
                    <button
                      type="button"
                      onClick={() => copySimLink(mod.code, 1)}
                      title="Sao chép liên kết chia sẻ mô phỏng"
                      aria-label={`Sao chép liên kết ${mod.code}`}
                      className="p-2.5 rounded-xl border border-slate-200 hover:border-brand-400 text-slate-600 hover:text-brand-700 bg-slate-50 transition-colors"
                    >
                      {copiedKey === `${mod.code}-1` ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Cross-link strip to 3D BIM Library */}
        <div className="mt-12 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 rounded-3xl p-7 md:p-9 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-300 mb-1.5">
              Hệ sinh thái Kỹ thuật Số HTC · BIM 3D + Mô phỏng 4D
            </div>
            <h3 className="text-xl md:text-2xl font-bold mb-2">
              Kết hợp Xem 26 Mô hình 3D BIM Công trình XLNT &amp; XLKT
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Từ bản vẽ BIM 3D LOD 300 không va chạm kết cấu đến mô phỏng động học quá trình xử lý, lan truyền môi trường và ngập lụt phục vụ ĐTM, GPMT và thiết kế thi công.
            </p>
          </div>
          <Link
            href="/thu-vien-3d"
            className="shrink-0 inline-flex items-center gap-2 bg-white text-brand-900 hover:bg-brand-50 px-6 py-3 rounded-full font-bold text-sm transition-all shadow"
          >
            <Box className="w-4 h-4" />
            Mở Thư viện 26 Mô hình 3D
          </Link>
        </div>
      </div>

      {/* Simulation Studio Modal */}
      {activeMod && (
        <SimStudioModal
          key={activeMod.code}
          module={activeMod}
          scenarioIndex={activeScenarioIdx}
          onScenarioChange={handleScenarioChange}
          onClose={closeStudio}
          onOpenCta={(m) => setCtaMod(m)}
          onCopyLink={copySimLink}
          copiedKey={copiedKey}
        />
      )}

      {/* CTA Modal */}
      {ctaMod && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCtaMod(null);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-3 py-1 rounded-full mb-2">
                  {ctaMod.code} · {ctaMod.domainLabel}
                </span>
                <h3 className="text-xl font-bold text-slate-900 leading-snug">
                  Đặt Mô phỏng Kỹ thuật theo Số liệu Dự án Thực tế
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCtaMod(null)}
                aria-label="Đóng hộp thoại"
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 mb-5 text-sm text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">{ctaMod.title}</p>
              <p>
                Bộ giải chuẩn: <b>{ctaMod.engines.slice(0, 3).join(", ")}</b>
              </p>
              <p>
                Quy chuẩn đối chiếu: <b>{ctaMod.qcvn}</b>
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Đội ngũ chuyên gia của <b>{siteConfig.legalName}</b> tiếp nhận hồ sơ bản vẽ, số liệu quan trắc hoặc DEM địa hình của doanh nghiệp để chạy mô phỏng trên các bộ giải chuyên dụng phục vụ ĐTM, GPMT, phương án ứng phó sự cố &amp; tối ưu vận hành.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <a
                href={siteConfig.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Zalo Kỹ sư
              </a>
              <a
                href={`tel:${siteConfig.phoneTel}`}
                className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                <Phone className="w-4 h-4" />
                {siteConfig.phone}
              </a>
              <EmailActionLink
                email={siteConfig.email}
                subject={`[HTC Mô phỏng 4D] Yêu cầu Chạy mô hình Dự án - ${ctaMod.code}`}
                body={`Kính gửi ${siteConfig.legalName},\n\nTôi muốn đăng ký chạy mô phỏng đánh giá cho dự án theo chuyên đề: ${ctaMod.code} — ${ctaMod.title}.\nQuy chuẩn mục tiêu: ${ctaMod.qcvn}\nThông tin dự án / công suất: ...\nSố điện thoại liên hệ: ...`}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                <Mail className="w-4 h-4" />
                Gửi Email
              </EmailActionLink>
            </div>

            <div className="text-xs text-slate-500 flex items-start gap-2 pt-3 border-t border-slate-100">
              <MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>
                {siteConfig.address} · Email: <b className="text-slate-700">{siteConfig.email}</b>
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
