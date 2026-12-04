"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Check,
  Copy,
  ExternalLink,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Rotate3d,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { BIM_MODELS, BIM_SECTORS, type BimModelCard } from "@/data/bim-models";
import { siteConfig } from "@/lib/site";

type DomainFilter = "ALL" | "WWTP" | "APCD";

export default function BimShowroomClient() {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [domain, setDomain] = useState<DomainFilter>("ALL");
  const [activeModel, setActiveModel] = useState<BimModelCard | null>(null);
  const [ctaModel, setCtaModel] = useState<BimModelCard | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const code = p.get("model") || p.get("code");
      if (code) {
        const hit = BIM_MODELS.find((m) => m.code.toUpperCase() === code.trim().toUpperCase());
        if (hit) {
          tid = window.setTimeout(() => setActiveModel(hit), 0);
        }
      }
    } catch {
      // ignore invalid query string
    }
    return () => {
      if (tid !== null) window.clearTimeout(tid);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeViewer();
        setCtaModel(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIM_MODELS.filter((m) => {
      if (domain !== "ALL" && m.domain !== domain) return false;
      if (sector !== "ALL" && m.sector_code !== sector) return false;
      if (q) {
        const hay = `${m.code} ${m.sector_name} ${m.title} ${m.capacity} ${m.tech} ${m.qcvn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, sector, domain]);

  function openViewer(model: BimModelCard) {
    setActiveModel(model);
    try {
      window.history.replaceState(null, "", `?model=${encodeURIComponent(model.code)}`);
    } catch {
      // ignore
    }
  }

  function closeViewer() {
    setActiveModel(null);
    try {
      window.history.replaceState(null, "", "/thu-vien-3d");
    } catch {
      // ignore
    }
  }

  async function copyModelLink(code: string) {
    const url = `${siteConfig.url}/thu-vien-3d?model=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
    } catch {
      // clipboard blocked fallback ignored
    }
  }

  function buildMailtoHref(m: BimModelCard) {
    const subject = encodeURIComponent(`[HTC BIM 3D] Yêu cầu Bản vẽ A3 & Khái toán - ${m.code}`);
    const body = encodeURIComponent(
      `Kính gửi ${siteConfig.legalName},\n\nTôi quan tâm giải pháp mẫu: ${m.code} — ${m.title}.\nQuy mô tham chiếu: ${m.capacity}\nCông suất dự kiến của doanh nghiệp: ...\nSố điện thoại liên hệ: ...`
    );
    return `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
  }

  return (
    <section id="thu-vien-grid" className="py-12 md:py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">26 Mô hình</div>
              <div className="text-xs text-slate-500">13 XLNT + 13 XLKT 3D</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">13 Ngành</div>
              <div className="text-xs text-slate-500">Sản xuất &amp; Hạ tầng</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">0 Va chạm</div>
              <div className="text-xs text-slate-500">Kiểm định BIM LOD 300</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <Rotate3d className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">Xoay 360°</div>
              <div className="text-xs text-slate-500">Cắt lớp &amp; Xem BOQ trực tiếp</div>
            </div>
          </div>
        </div>

        <div className="sticky top-[74px] z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo ngành, mã mẫu, công nghệ (MBR, DAF, Biofilter, Baghouse, QCVN...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-500 text-sm text-slate-900"
            />
          </div>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Lọc theo ngành công nghiệp"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-500 text-sm text-slate-800 font-medium"
          >
            <option value="ALL">Tất cả 13 Ngành</option>
            {BIM_SECTORS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(
              [
                ["ALL", "Tất cả (26)"],
                ["WWTP", "XLNT (13)"],
                ["APCD", "XLKT (13)"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setDomain(val)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  domain === val
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-slate-500 lg:px-2 text-right whitespace-nowrap">
            Hiển thị <span className="text-brand-700 font-bold">{filtered.length}</span> / {BIM_MODELS.length}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-medium mb-4">Không tìm thấy mô hình phù hợp với bộ lọc hiện tại.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSector("ALL");
                setDomain("ALL");
              }}
              className="px-5 py-2.5 rounded-full bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m) => {
              const isWt = m.domain === "WWTP";
              const boq = m.boq_summary;
              return (
                <article
                  key={m.code}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brand-300 transition-all duration-300 overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => openViewer(m)}
                    className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden group text-left"
                  >
                    <img
                      src={`/thu-vien-3d/thumbs/${m.code}.webp`}
                      alt={`${m.code} — ${m.title}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm ${
                        isWt ? "bg-accent-600" : "bg-teal-600"
                      }`}
                    >
                      {isWt ? "XLNT" : "XLKT"}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/95 text-white shadow-sm">
                      0 Va chạm
                    </span>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                      <Rotate3d className="w-3.5 h-3.5" />
                      Xoay 3D
                    </span>
                  </button>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-xs font-bold text-brand-700 mb-1.5">
                      <span>
                        {m.code} · {m.sector_name}
                      </span>
                      <span className="text-slate-400 font-semibold">
                        {m.scales?.length ? `A3 1:${m.scales[0]}` : "LOD 300"}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 leading-snug mb-3">{m.title}</h2>

                    <div className="text-sm text-slate-600 space-y-1.5 mb-4">
                      <p>
                        <span className="font-semibold text-slate-800">Quy mô mẫu:</span> {m.capacity}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">Dây chuyền:</span> {m.tech}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">Quy chuẩn:</span> {m.qcvn}
                      </p>
                    </div>

                    {boq && boq.objects > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4 text-[11px] font-semibold text-slate-600">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100">{boq.objects} cấu kiện 3D</span>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100">BTCT: {boq.btct_m3} m³</span>
                        {boq.duct_m > 0 ? (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100">Ống gió: {boq.duct_m} md</span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100">Ống CN: {boq.pipe_m} md</span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openViewer(m)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors"
                      >
                        <Rotate3d className="w-4 h-4" />
                        Xoay 3D 360°
                      </button>
                      <button
                        type="button"
                        onClick={() => setCtaModel(m)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-accent-50 hover:bg-accent-100 text-accent-900 border border-accent-200 text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors"
                      >
                        Bản vẽ &amp; Khái toán
                      </button>
                      <button
                        type="button"
                        onClick={() => copyModelLink(m.code)}
                        title="Sao chép liên kết chia sẻ mô hình 3D"
                        aria-label={`Sao chép liên kết ${m.code}`}
                        className="p-2.5 rounded-xl border border-slate-200 hover:border-brand-400 text-slate-600 hover:text-brand-700 bg-slate-50 transition-colors"
                      >
                        {copiedCode === m.code ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {activeModel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeViewer();
          }}
        >
          <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
            <div className="px-4 py-3 bg-gradient-to-r from-brand-900 via-brand-800 to-accent-900 text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-brand-100 font-semibold">
                  {activeModel.code} · {activeModel.sector_name} · {activeModel.capacity}
                </div>
                <div className="text-sm sm:text-base font-bold truncate">{activeModel.title}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyModelLink(activeModel.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                >
                  {copiedCode === activeModel.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{copiedCode === activeModel.code ? "Đã chép link" : "Chép link 3D"}</span>
                </button>
                <a
                  href={`/thu-vien-3d/viewer.html?code=${encodeURIComponent(activeModel.code)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tab riêng</span>
                </a>
                <button
                  type="button"
                  onClick={closeViewer}
                  aria-label="Đóng trình xem 3D"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold"
                >
                  <X className="w-4 h-4" />
                  Đóng
                </button>
              </div>
            </div>
            <iframe
              src={`/thu-vien-3d/viewer.html?code=${encodeURIComponent(activeModel.code)}&embed=1`}
              title={`${activeModel.code} — ${activeModel.title}`}
              className="flex-1 w-full border-0 bg-[#eef3f8]"
            />
          </div>
        </div>
      )}

      {ctaModel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCtaModel(null);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-3 py-1 rounded-full mb-2">
                  {ctaModel.code} · {ctaModel.sector_name}
                </span>
                <h3 className="text-xl font-bold text-slate-900 leading-snug">
                  Nhận Bộ Bản vẽ A3 &amp; Khái toán Đầu tư
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCtaModel(null)}
                aria-label="Đóng hộp thoại"
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 mb-5 text-sm text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">{ctaModel.title}</p>
              <p>Quy mô mẫu: <b>{ctaModel.capacity}</b> · Chuẩn: <b>{ctaModel.qcvn}</b></p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Đội ngũ kỹ sư <b>{siteConfig.legalName}</b> sẽ hiệu chỉnh mặt bằng theo diện tích thực tế của nhà máy và gửi hồ sơ bản vẽ PDF A3 + Bảng khái toán chi phí thiết bị trong vòng 24 giờ.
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
              <a
                href={buildMailtoHref(ctaModel)}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                <Mail className="w-4 h-4" />
                Gửi Email
              </a>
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
