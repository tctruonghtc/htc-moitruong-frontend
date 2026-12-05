"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

interface EmailActionLinkProps {
  email: string;
  subject?: string;
  body?: string;
  className?: string;
  children: React.ReactNode;
}

function buildMailto(email: string, subject?: string, body?: string): string {
  const qs: string[] = [];
  if (subject) qs.push(`subject=${encodeURIComponent(subject)}`);
  if (body) qs.push(`body=${encodeURIComponent(body)}`);
  return qs.length > 0 ? `mailto:${email}?${qs.join("&")}` : `mailto:${email}`;
}

export default function EmailActionLink({
  email,
  subject,
  body,
  className,
  children,
}: EmailActionLinkProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopyFeedback() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }

    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 3200);
  }

  return (
    <>
      <a
        href={buildMailto(email, subject, body)}
        onClick={() => {
          void handleCopyFeedback();
        }}
        className={className}
      >
        {children}
      </a>
      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-[120] max-w-sm rounded-2xl bg-slate-900/95 text-white px-4 py-3 text-xs sm:text-sm font-medium shadow-2xl border border-emerald-400/40 flex items-center gap-2.5 backdrop-blur-md"
        >
          <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
          <span>
            Đã sao chép email <b>{email}</b> (dùng dán vào Gmail nếu máy chưa cài ứng dụng Mail)
          </span>
        </div>
      )}
    </>
  );
}
