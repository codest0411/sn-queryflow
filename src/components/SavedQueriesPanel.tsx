"use client";

import React, { useState } from "react";
import { BookmarkPlus, Cloud, HardDrive, Trash2, FolderOpen } from "lucide-react";
import type { SavedQueryItem, StorageBackend } from "@/lib/savedQueriesClient";

interface SavedQueriesPanelProps {
  items: SavedQueryItem[];
  backend: StorageBackend;
  isLoading: boolean;
  onSave: (name: string) => Promise<void>;
  onLoad: (item: SavedQueryItem) => void;
  onDelete: (id: string) => Promise<void>;
}

export function SavedQueriesPanel({
  items,
  backend,
  isLoading,
  onSave,
  onLoad,
  onDelete,
}: SavedQueriesPanelProps) {
  const [queryName, setQueryName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryName.trim();
    if (!trimmed || isSaving) return;
    setIsSaving(true);
    try {
      await onSave(trimmed);
      setQueryName("");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#2B2520] bg-[#13110F]/95 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-[#FF9F1C]" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F4EFEA]">
            Saved Query Vault
          </h2>
        </div>

        <span
          title={
            backend === "d1"
              ? "Connected to Cloudflare D1 Edge Database"
              : "Using browser localStorage (deploy to Cloudflare Pages for D1 sync)"
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
            backend === "d1"
              ? "bg-[#2DD4BF]/10 border-[#2DD4BF]/40 text-[#2DD4BF]"
              : "bg-[#FF9F1C]/10 border-[#FF9F1C]/35 text-[#FFD180]"
          }`}
        >
          {backend === "d1" ? (
            <>
              <Cloud className="w-3 h-3" />
              Cloudflare D1
            </>
          ) : (
            <>
              <HardDrive className="w-3 h-3" />
              Local Cache
            </>
          )}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={queryName}
          onChange={(e) => setQueryName(e.target.value)}
          placeholder="Name this query (e.g., VIP P1 Triage)..."
          className="flex-1 min-w-0 rounded-xl border border-[#2B2520] bg-[#0B0A09] px-3 py-2 text-xs text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C] transition-colors"
        />
        <button
          type="submit"
          disabled={!queryName.trim() || isSaving}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FF9F1C] text-[#0B0A09] hover:bg-[#FFB347] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          {isSaving ? "Saving..." : "Save"}
        </button>
      </form>

      {isLoading ? (
        <p className="text-xs text-[#6E655E] py-1">Loading saved queries...</p>
      ) : items.length === 0 ? (
        <p className="text-xs text-[#6E655E] py-1">
          No saved queries yet. Save your current builder configuration above.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="group inline-flex items-center gap-1.5 rounded-xl border border-[#2B2520] bg-[#1A1714] hover:border-[#FF9F1C]/50 pl-2.5 pr-1.5 py-1 transition-colors"
            >
              <button
                type="button"
                onClick={() => onLoad(item)}
                className="text-left flex items-center gap-2 cursor-pointer"
              >
                <span className="text-xs font-medium text-[#F4EFEA] group-hover:text-[#FFD180]">
                  {item.name}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0B0A09] text-[#2DD4BF] border border-[#2B2520]">
                  {item.tableName}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Delete ${item.name}`}
                className="p-1 rounded-lg text-[#6E655E] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
