"use client";

import React, { useMemo } from "react";
import {
  buildHighlightSpans,
  cn,
  ISSUE_TYPE_STYLES,
  normalizeIssueType,
} from "@/lib/utils";
import type { IssueType } from "@/schemas/evaluation";

interface InteractiveTextProps {
  text: string;
  upgrades:
    | Array<{ originalPhrase?: string; issueType?: IssueType } | undefined>
    | undefined;
  resolvedIndices: Set<number>;
  activeIndex: number | null;
  onSelectUpgrade: (index: number) => void;
}

export function InteractiveText({
  text,
  upgrades,
  resolvedIndices,
  activeIndex,
  onSelectUpgrade,
}: InteractiveTextProps) {
  const spans = useMemo(() => {
    const cleanUpgrades = (upgrades || []).map((u) => ({
      originalPhrase: u?.originalPhrase,
      issueType: u?.issueType,
    }));
    return buildHighlightSpans(text, cleanUpgrades, resolvedIndices);
  }, [text, upgrades, resolvedIndices]);

  const segments = useMemo(() => {
    const result: Array<
      | { kind: "text"; content: string }
      | { kind: "highlight"; span: (typeof spans)[number] }
    > = [];
    let cursor = 0;

    for (const span of spans) {
      if (span.start > cursor) {
        result.push({ kind: "text", content: text.slice(cursor, span.start) });
      }
      result.push({ kind: "highlight", span });
      cursor = span.end;
    }

    if (cursor < text.length) {
      result.push({ kind: "text", content: text.slice(cursor) });
    }
    return result;
  }, [text, spans]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2 text-[11px] font-semibold dark:border-slate-800">
        <span className="text-slate-500 dark:text-slate-400">Click highlighted phrases:</span>
        {(Object.keys(ISSUE_TYPE_STYLES) as IssueType[]).map((key) => {
          const style = ISSUE_TYPE_STYLES[key];
          return (
            <span
              key={key}
              className={cn(
                "rounded-full border px-2 py-0.5",
                style.bg,
                style.text,
                style.border
              )}
            >
              {style.label}
            </span>
          );
        })}
      </div>

      <div className="min-h-[250px] whitespace-pre-wrap text-[15px] leading-7 text-[#0F172A] dark:text-slate-100">
        {segments.map((seg, i) => {
          if (seg.kind === "text") {
            return <React.Fragment key={i}>{seg.content}</React.Fragment>;
          }
          const { span } = seg;
          const style = ISSUE_TYPE_STYLES[normalizeIssueType(span.issueType)];
          const isActive = activeIndex === span.index;
          return (
            <button
              key={`${span.index}-${span.start}`}
              type="button"
              onClick={() => onSelectUpgrade(span.index)}
              aria-label={`${style.label} suggestion: ${span.text}`}
              className={cn(
                "inline rounded-md border px-1 py-0.5 text-left font-medium transition-all cursor-pointer",
                style.bg,
                style.text,
                style.border,
                isActive && `ring-2 ${style.ring} ring-offset-1 dark:ring-offset-slate-900`
              )}
            >
              {span.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
