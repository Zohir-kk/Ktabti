"use client";

import { Copy, PlusCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LinkersBankProps {
  linkers: Array<string | undefined> | undefined;
  onInsertLinker: (linker: string) => void;
}

export function LinkersBank({ linkers, onInsertLinker }: LinkersBankProps) {
  const { messages } = useLocale();
  const { linkersBank: lb } = messages;
  const validLinkers = (linkers || []).filter(
    (l): l is string => typeof l === "string" && l.trim().length > 0
  );

  if (validLinkers.length === 0) return null;

  const handleCopy = async (linker: string) => {
    try {
      await navigator.clipboard.writeText(linker);
      toast.success(formatMessage(lb.copiedToast, { linker }));
    } catch {
      toast.error(lb.copyErrorToast);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm md:text-base">
            <Sparkles className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
            {lb.title}
          </CardTitle>
          <span className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            {lb.subtitle}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {validLinkers.map((linker, idx) => (
            <div
              key={`${linker}-${idx}`}
              className="inline-flex min-h-10 items-center overflow-hidden rounded-xl border border-indigo-200 bg-indigo-50/70 text-xs md:text-sm font-semibold text-indigo-900 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-200"
            >
              <button
                type="button"
                onClick={() => onInsertLinker(linker)}
                className="inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 hover:bg-indigo-100 cursor-pointer dark:hover:bg-indigo-900/60"
                title={formatMessage(lb.insertTitle, { linker })}
              >
                <PlusCircle className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                <span dir="ltr">{linker}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy(linker)}
                aria-label={formatMessage(lb.copyAria, { linker })}
                className="inline-flex min-h-10 min-w-10 items-center justify-center border-s border-indigo-200 px-2.5 py-1.5 text-indigo-600 hover:bg-indigo-100 cursor-pointer dark:border-indigo-800/70 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                title={lb.copyTitle}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
