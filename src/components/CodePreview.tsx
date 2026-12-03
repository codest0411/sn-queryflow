"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Terminal, Code2, Sparkles } from "lucide-react";
import type { ScriptType } from "@/lib/queryGenerator";

interface CodePreviewProps {
  standardScript: string;
  encodedScript: string;
  encodedQueryString: string;
  tableName: string;
  scriptType: ScriptType;
}

type PreviewMode = "standard" | "encoded";

function highlightLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("//")) {
    return <span className="text-[#6E655E] italic">{line}</span>;
  }

  // Tokenize strings, keywords, ServiceNow classes, and methods cleanly
  const tokenRegex =
    /('(?:\\.|[^'])*'|\b(?:var|new|while)\b|\b(?:GlideRecord|GlideAggregate|gs)\b|\b(?:addActiveQuery|addNullQuery|addNotNullQuery|addQuery|addEncodedQuery|addAggregate|getAggregate|orderBy|setLimit|query|next|getUniqueValue|getValue|getDisplayValue|info)\b|\b\d+\b)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = "text-[#F4EFEA]";

    if (token.startsWith("'")) {
      className = "text-[#FDBA74]";
    } else if (token === "var" || token === "new" || token === "while") {
      className = "text-[#FF9F1C] font-medium";
    } else if (
      token === "GlideRecord" ||
      token === "GlideAggregate" ||
      token === "gs"
    ) {
      className = "text-[#FCD34D] font-semibold";
    } else if (/^\d+$/.test(token)) {
      className = "text-[#F472B6]";
    } else {
      className = "text-[#2DD4BF]";
    }

    parts.push(
      <span key={`${match.index}-${token}`} className={className}>
        {token}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : line;
}

export function CodePreview({
  standardScript,
  encodedScript,
  encodedQueryString,
  tableName,
  scriptType,
}: CodePreviewProps) {
  const [mode, setMode] = useState<PreviewMode>("standard");
  const [copied, setCopied] = useState(false);

  const activeCode = mode === "standard" ? standardScript : encodedScript;
  const lines = activeCode.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement("textarea");
      textarea.value = activeCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const safeTable = (tableName.trim() || "incident").replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    );
    const suffix = mode === "encoded" ? "encoded" : "standard";
    const filename = `${safeTable}_${scriptType.toLowerCase()}_${suffix}.js`;

    const blob = new Blob([activeCode], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="flex flex-col h-full rounded-2xl border border-[#2B2520] bg-[#13110F]/95 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#2B2520] bg-[#171411]">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0E0C0A] border border-[#2B2520]">
          <button
            type="button"
            onClick={() => setMode("standard")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              mode === "standard"
                ? "bg-[#FF9F1C] text-[#0B0A09] shadow-[0_0_20px_rgba(255,159,28,0.28)]"
                : "text-[#A89F96] hover:text-[#F4EFEA]"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Standard Script
          </button>
          <button
            type="button"
            onClick={() => setMode("encoded")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              mode === "encoded"
                ? "bg-[#FF9F1C] text-[#0B0A09] shadow-[0_0_20px_rgba(255,159,28,0.28)]"
                : "text-[#A89F96] hover:text-[#F4EFEA]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Encoded Query Script
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              copied
                ? "bg-[#2DD4BF]/15 border-[#2DD4BF]/50 text-[#2DD4BF]"
                : "bg-[#1A1714] border-[#2B2520] text-[#F4EFEA] hover:border-[#FF9F1C]/60 hover:text-[#FFD180]"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Script
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[#2B2520] bg-[#1A1714] text-[#F4EFEA] hover:border-[#2DD4BF]/60 hover:text-[#2DD4BF] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .js
          </button>
        </div>
      </div>

      {/* Live Encoded Filter Strip */}
      <div className="px-4 py-2.5 border-b border-[#2B2520]/80 bg-[#0F0D0B] flex items-center gap-2 overflow-x-auto">
        <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-[#A89F96] shrink-0">
          <Sparkles className="w-3 h-3 text-[#2DD4BF]" />
          Encoded:
        </span>
        {encodedQueryString ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            {encodedQueryString.split("^").map((part, idx) => (
              <React.Fragment key={`${part}-${idx}`}>
                {idx > 0 && (
                  <span className="text-[#FF9F1C] font-mono text-xs font-bold">
                    ^
                  </span>
                )}
                <code className="px-2 py-0.5 rounded-md bg-[#1A1714] border border-[#2B2520] text-[#2DD4BF] font-mono text-xs whitespace-nowrap">
                  {part}
                </code>
              </React.Fragment>
            ))}
          </div>
        ) : (
          <span className="text-xs font-mono text-[#6E655E]">
            (unfiltered — queries all records)
          </span>
        )}
      </div>

      {/* Syntax-Highlighted Code Block */}
      <div className="relative flex-1 overflow-auto p-4 font-mono text-[13px] leading-6 bg-[#0B0A09]/70">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr
                key={idx}
                className="hover:bg-[#1A1714]/55 transition-colors group"
              >
                <td className="select-none pr-4 text-right text-[#544D47] group-hover:text-[#A89F96] w-9 align-top text-xs leading-6">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-[#F4EFEA] align-top">
                  {highlightLine(line)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Meta */}
      <div className="px-4 py-2.5 border-t border-[#2B2520] bg-[#141210] flex items-center justify-between text-[11px] text-[#A89F96]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2DD4BF] animate-pulse" />
            ServiceNow Server-Side JS (ES5/ES12)
          </span>
        </div>
        <span className="font-mono text-[#6E655E]">
          {lines.length} lines · {activeCode.length} chars
        </span>
      </div>
    </section>
  );
}
