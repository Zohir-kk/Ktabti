import React from "react";

interface DarjaTextProps {
  text: string;
  className?: string;
}

/**
 * Renders Algerian Darja Arabic text in RTL while isolating embedded English
 * grammar terms/quoted words with <bdi dir="ltr"> so mixed punctuation never scrambles.
 */
export function DarjaText({ text, className }: DarjaTextProps) {
  const parts = text.split(/([A-Za-z0-9][A-Za-z0-9\s'’\-.,/]*[A-Za-z0-9]|[A-Za-z]+)/g);

  return (
    <p dir="rtl" lang="ar" className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isLatin = /[A-Za-z]/.test(part);
        if (isLatin) {
          return (
            <bdi
              key={idx}
              dir="ltr"
              className="mx-0.5 inline-block rounded bg-white/70 px-1 font-medium text-[#0A382C] dark:bg-slate-800/90 dark:text-emerald-300"
            >
              {part}
            </bdi>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </p>
  );
}
