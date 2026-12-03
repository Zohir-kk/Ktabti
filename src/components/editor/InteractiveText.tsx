"use client";

import React, { useMemo } from "react";
import {
  buildHighlightSpans,
  cn,
  ISSUE_TYPE_STYLES,
  normalizeIssueType,
} from "@/lib/utils";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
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
  const { messages } = useLocale();
  const { interactiveText: it } = messages;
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
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-2.5 text-xs md:text-sm font-semibold dark:border-slate-800">
        <span className="w-full sm:w-auto text-slate-600 dark:text-slate-400">
          {it.legendPrefix}
        </span>
        {(Object.keys(ISSUE_TYPE_STYLES) as IssueType[]).map((key) => {
          const style = ISSUE_TYPE_STYLES[key];
          return (
            <span
              key={key}
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[11px] md:text-xs",
                style.bg,
                style.text,
                style.border
              )}
            >
              {it.issueLabels[key]}
            </span>
          );
        })}
      </div>

      <div
        dir="ltr"
        lang="en"
        className="min-h-[210px] sm:min-h-[270px] md:min-h-[300px] xl:min-h-[340px] max-w-[68ch] whitespace-pre-wrap text-left text-base leading-8 text-[#0F172A] dark:text-slate-100"
      >
        {segments.map((seg, i) => {
          if (seg.kind === "text") {
            return <React.Fragment key={i}>{seg.content}</React.Fragment>;
          }
          const { span } = seg;
          const issueType = normalizeIssueType(span.issueType);
          const style = ISSUE_TYPE_STYLES[issueType];
          const label = it.issueLabels[issueType];
          const isActive = activeIndex === span.index;
          return (
            <button
              key={`${span.index}-${span.start}`}
              type="button"
              data-inline-phrase="true"
              onClick={() => onSelectUpgrade(span.index)}
              aria-label={formatMessage(it.suggestionAria, {
                label,
                phrase: span.text,
              })}
              className={cn(
                "inline rounded-md border px-1.5 py-0.5 text-left font-medium transition-all cursor-pointer",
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
