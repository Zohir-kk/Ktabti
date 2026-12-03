"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, CheckCircle2, Copy, EyeOff, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { IssueType } from "@/schemas/evaluation";
import {
  cn,
  findPhraseRange,
  ISSUE_TYPE_STYLES,
  normalizeIssueType,
} from "@/lib/utils";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DarjaText } from "@/components/feedback/DarjaText";

interface UpgradeCardProps {
  index: number;
  upgrade: {
    originalPhrase?: string;
    issueType?: IssueType;
    upgradedOptions?: Array<string | undefined>;
    whyInEnglish?: string;
    whyInDarja?: string;
  };
  draftText: string;
  isResolved: boolean;
  isIgnored: boolean;
  isActive: boolean;
  showDarja: boolean;
  onFocusCard: (index: number) => void;
  onApplyUpgrade: (
    index: number,
    originalPhrase: string,
    chosenOption: string
  ) => void;
  onIgnoreUpgrade: (index: number, originalPhrase?: string) => void;
  onRestoreUpgrade: (index: number, originalPhrase?: string) => void;
}

export function UpgradeCard({
  index,
  upgrade,
  draftText,
  isResolved,
  isIgnored,
  isActive,
  showDarja,
  onFocusCard,
  onApplyUpgrade,
  onIgnoreUpgrade,
  onRestoreUpgrade,
}: UpgradeCardProps) {
  const { messages } = useLocale();
  const { upgradeCard: uc, interactiveText } = messages;
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isActive && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isActive]);

  const issueType: IssueType = normalizeIssueType(upgrade.issueType);
  const style = ISSUE_TYPE_STYLES[issueType];
  const issueLabel = interactiveText.issueLabels[issueType];
  const originalPhrase = upgrade.originalPhrase?.trim() || "";
  const options = (upgrade.upgradedOptions || []).filter(
    (opt): opt is string => typeof opt === "string" && opt.trim().length > 0
  );

  const canMatchInDraft = Boolean(
    originalPhrase && findPhraseRange(draftText, originalPhrase)
  );

  const badgeVariant =
    issueType === "grammar"
      ? "rose"
      : issueType === "coherence"
        ? "indigo"
        : issueType === "spelling"
          ? "orange"
          : issueType === "punctuation"
            ? "sky"
            : "amber";

  const handleCopyFallback = async (option: string) => {
    try {
      await navigator.clipboard.writeText(option);
      toast.success(uc.copied);
    } catch {
      toast.error(uc.copyFailed);
    }
  };

  if (isIgnored && !isResolved) {
    return (
      <Card
        ref={cardRef}
        className="border-slate-200 bg-slate-50/75 opacity-80 transition-all dark:border-slate-800 dark:bg-slate-900/60"
      >
        <CardContent className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <Badge variant={badgeVariant}>{issueLabel}</Badge>
              <span className="text-[11px] md:text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uc.ignoredBadge}
              </span>
            </div>
            {originalPhrase && (
              <p dir="ltr" className="truncate text-xs md:text-sm text-slate-500 dark:text-slate-400">
                “{originalPhrase}”
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onRestoreUpgrade(index, originalPhrase)}
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs md:text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uc.restore}</span>
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      ref={cardRef}
      onClick={() => onFocusCard(index)}
      className={cn(
        "@container transition-all",
        isResolved &&
          "border-emerald-200 bg-emerald-50/35 opacity-85 dark:border-emerald-800/70 dark:bg-emerald-950/30",
        isActive && !isResolved && `ring-2 ${style.ring} shadow-sm`,
        !isResolved && !isActive && "hover:border-slate-300 dark:hover:border-slate-700"
      )}
    >
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant={badgeVariant}>{issueLabel}</Badge>
          {isResolved ? (
            <span className="inline-flex items-center gap-1 text-xs md:text-sm font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {uc.applied}
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onIgnoreUpgrade(index, originalPhrase);
              }}
              aria-label={formatMessage(uc.ignoreAria, {
                phrase: originalPhrase,
              })}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 text-xs md:text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uc.ignore}</span>
            </button>
          )}
        </div>

        {originalPhrase && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm md:text-[15px] dark:border-slate-700 dark:bg-slate-800/70">
            <span className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
              {uc.originalLabel}{" "}
            </span>
            <bdi
              dir="ltr"
              className={cn(
                "font-semibold",
                isResolved
                  ? "line-through text-slate-400 dark:text-slate-500"
                  : "text-slate-900 dark:text-slate-100"
              )}
            >
              “{originalPhrase}”
            </bdi>
          </div>
        )}

        {options.length > 0 && !isResolved && (
          <div className="space-y-1.5">
            <p className="text-[11px] md:text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {canMatchInDraft ? uc.tapToApply : uc.editedManually}
            </p>
            <div className="grid grid-cols-1 gap-2 @lg:grid-cols-2">
              {options.map((opt, optIdx) => (
                <button
                  key={optIdx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (canMatchInDraft && originalPhrase) {
                      onApplyUpgrade(index, originalPhrase, opt);
                    } else {
                      handleCopyFallback(opt);
                    }
                  }}
                  className="group flex min-h-11 items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-left text-sm md:text-[15px] font-semibold text-[#0A382C] transition-colors hover:border-[#0A382C] hover:bg-emerald-50 cursor-pointer dark:border-emerald-800/70 dark:bg-slate-950/60 dark:text-emerald-300 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/60"
                >
                  <span dir="ltr" className="leading-snug">{opt}</span>
                  {canMatchInDraft ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs md:text-sm font-bold text-emerald-700 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform dark:text-emerald-400">
                      {uc.apply}
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </span>
                  ) : (
                    <Copy
                      className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#0A382C] dark:text-slate-500 dark:group-hover:text-emerald-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {upgrade.whyInEnglish && (
          <p
            dir="ltr"
            lang="en"
            className="text-left text-sm md:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
          >
            {upgrade.whyInEnglish}
          </p>
        )}

        {showDarja && upgrade.whyInDarja && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
            <DarjaText
              text={upgrade.whyInDarja}
              className="text-[15px] md:text-base leading-7 text-slate-800 dark:text-slate-200"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
