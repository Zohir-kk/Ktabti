"use client";

import { Copy, PlusCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LinkersBankProps {
  linkers: Array<string | undefined> | undefined;
  onInsertLinker: (linker: string) => void;
}

export function LinkersBank({ linkers, onInsertLinker }: LinkersBankProps) {
  const validLinkers = (linkers || []).filter(
    (l): l is string => typeof l === "string" && l.trim().length > 0
  );

  if (validLinkers.length === 0) return null;

  const handleCopy = async (linker: string) => {
    try {
      await navigator.clipboard.writeText(linker);
      toast.success(`Copied "${linker}"`);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Sparkles className="h-4 w-4 text-[#0A382C]" aria-hidden="true" />
            Recommended Linkers (Coherence Boost)
          </CardTitle>
          <span className="text-[11px] text-slate-500">
            Click to insert or copy
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {validLinkers.map((linker, idx) => (
            <div
              key={`${linker}-${idx}`}
              className="inline-flex items-center overflow-hidden rounded-lg border border-indigo-200 bg-indigo-50/70 text-xs font-semibold text-indigo-900"
            >
              <button
                type="button"
                onClick={() => onInsertLinker(linker)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 hover:bg-indigo-100 cursor-pointer"
                title={`Insert "${linker}" into draft`}
              >
                <PlusCircle className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                <span>{linker}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy(linker)}
                aria-label={`Copy linker ${linker}`}
                className="border-l border-indigo-200 px-2 py-1.5 text-indigo-600 hover:bg-indigo-100 cursor-pointer"
                title="Copy"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
