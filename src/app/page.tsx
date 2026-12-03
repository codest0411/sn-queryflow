"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  SlidersHorizontal,
  Database,
  ArrowUpDown,
  Hash,
  Layers,
  RotateCcw,
  ChevronDown,
  Zap,
} from "lucide-react";
import {
  generateQueryScripts,
  type QueryCondition,
  type QueryConfig,
  type QueryOperator,
  type ScriptType,
} from "@/lib/queryGenerator";
import { COMMON_TABLES, QUERY_PRESETS } from "@/lib/presets";
import {
  createSavedQuery,
  fetchSavedQueries,
  removeSavedQuery,
  type SavedQueryItem,
  type StorageBackend,
} from "@/lib/savedQueriesClient";
import { CodePreview } from "@/components/CodePreview";
import { SavedQueriesPanel } from "@/components/SavedQueriesPanel";

const OPERATORS: { value: QueryOperator; label: string; unary?: boolean }[] = [
  { value: "=", label: "= (Equals)" },
  { value: "!=", label: "!= (Not Equals)" },
  { value: "CONTAINS", label: "CONTAINS" },
  { value: "STARTSWITH", label: "STARTSWITH" },
  { value: "ENDSWITH", label: "ENDSWITH" },
  { value: "IN", label: "IN (Comma list)" },
  { value: "ISEMPTY", label: "ISEMPTY", unary: true },
  { value: "ISNOTEMPTY", label: "ISNOTEMPTY", unary: true },
];

function createEmptyCondition(): QueryCondition {
  return {
    id: `cond-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    field: "",
    operator: "=",
    value: "",
  };
}

export default function Home() {
  const initialPreset = QUERY_PRESETS[0];

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialPreset.id
  );
  const [tableName, setTableName] = useState<string>(
    initialPreset.config.tableName
  );
  const [scriptType, setScriptType] = useState<ScriptType>(
    initialPreset.config.scriptType
  );
  const [activeOnly, setActiveOnly] = useState<boolean>(
    initialPreset.config.activeOnly
  );
  const [conditions, setConditions] = useState<QueryCondition[]>(
    initialPreset.config.conditions
  );
  const [orderBy, setOrderBy] = useState<string>(
    initialPreset.config.orderBy ?? ""
  );
  const [limitInput, setLimitInput] = useState<string>(
    initialPreset.config.limit ? String(initialPreset.config.limit) : ""
  );

  const [savedQueries, setSavedQueries] = useState<SavedQueryItem[]>([]);
  const [storageBackend, setStorageBackend] = useState<StorageBackend>("local");
  const [isLoadingSaved, setIsLoadingSaved] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetchSavedQueries()
      .then(({ items, backend }) => {
        if (!active) return;
        setSavedQueries(items);
        setStorageBackend(backend);
      })
      .finally(() => {
        if (active) setIsLoadingSaved(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentConfig: QueryConfig = useMemo(() => {
    const parsedLimit = Number(limitInput);
    return {
      tableName,
      scriptType,
      conditions,
      orderBy,
      limit:
        limitInput.trim() !== "" && Number.isFinite(parsedLimit) && parsedLimit > 0
          ? Math.floor(parsedLimit)
          : undefined,
      activeOnly,
    };
  }, [tableName, scriptType, conditions, orderBy, limitInput, activeOnly]);

  const generated = useMemo(
    () => generateQueryScripts(currentConfig),
    [currentConfig]
  );

  const applyConfig = (config: QueryConfig) => {
    setTableName(config.tableName);
    setScriptType(config.scriptType);
    setActiveOnly(config.activeOnly);
    setConditions(
      config.conditions.length > 0
        ? config.conditions.map((c, i) => ({
          ...c,
          id: c.id ?? `loaded-${Date.now()}-${i}`,
        }))
        : [createEmptyCondition()]
    );
    setOrderBy(config.orderBy ?? "");
    setLimitInput(config.limit ? String(config.limit) : "");
  };

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = QUERY_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      applyConfig(preset.config);
    }
  };

  const handleReset = () => {
    setSelectedPresetId("custom");
    setTableName("incident");
    setScriptType("GlideRecord");
    setActiveOnly(true);
    setConditions([createEmptyCondition()]);
    setOrderBy("");
    setLimitInput("");
  };

  const addCondition = () => {
    setSelectedPresetId("custom");
    setConditions((prev) => [...prev, createEmptyCondition()]);
  };

  const updateCondition = (
    index: number,
    patch: Partial<QueryCondition>
  ) => {
    setSelectedPresetId("custom");
    setConditions((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const removeCondition = (index: number) => {
    setSelectedPresetId("custom");
    setConditions((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      return next.length > 0 ? next : [createEmptyCondition()];
    });
  };

  const handleSaveQuery = async (name: string) => {
    const { item, backend } = await createSavedQuery(name, currentConfig);
    setStorageBackend(backend);
    setSavedQueries((prev) => [item, ...prev]);
  };

  const handleDeleteSavedQuery = async (id: string) => {
    const backend = await removeSavedQuery(id);
    setStorageBackend(backend);
    setSavedQueries((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#2B2520] bg-[#0B0A09]/85 backdrop-blur-md">
          <div className="max-w-370 mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-linear-to-br from-[#FF9F1C] to-[#D97706] p-px shadow-[0_0_24px_rgba(255,159,28,0.25)]">
                  <div className="w-full h-full rounded-[11px] bg-[#13110F] flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle cx="6" cy="6" r="2.5" stroke="#FF9F1C" strokeWidth="1.8" />
                      <circle cx="18" cy="12" r="2.5" stroke="#2DD4BF" strokeWidth="1.8" />
                      <circle cx="6" cy="18" r="2.5" stroke="#FF9F1C" strokeWidth="1.8" />
                      <path
                        d="M8.5 6.8L15.5 11.2M8.5 17.2L15.5 12.8"
                        stroke="#F4EFEA"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#F4EFEA]">
                      SN-QueryFlow
                    </h1>
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#1A1714] border border-[#2B2520] text-[#FF9F1C]">
                      <Zap className="w-2.5 h-2.5" />
                      Glide Studio
                    </span>
                  </div>
                  <p className="hidden md:block text-[11px] text-[#A89F96]">
                    Visual ServiceNow GlideRecord &amp; GlideAggregate Compiler
                  </p>
                </div>
              </div>

              {/* Preset Selector & GitHub Link */}
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    aria-label="Quick query presets"
                    value={selectedPresetId}
                    onChange={(e) => handlePresetChange(e.target.value)}
                    className="appearance-none rounded-xl border border-[#2B2520] bg-[#13110F] hover:border-[#FF9F1C]/60 pl-3 pr-8 py-2 text-xs font-medium text-[#F4EFEA] focus:outline-none focus:border-[#FF9F1C] transition-colors cursor-pointer"
                  >
                    {QUERY_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        Preset: {preset.name}
                      </option>
                    ))}
                    {selectedPresetId === "custom" && (
                      <option value="custom">Custom Query</option>
                    )}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A89F96] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>

                <a
                  href="https://github.com/codest0411/sn-queryflow"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#2B2520] bg-[#13110F] hover:border-[#FF9F1C]/60 hover:text-[#FFD180] text-xs font-medium text-[#F4EFEA] transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span className="hidden sm:inline">GitHub</span>
                </a>
              </div>
            </div>
          </header>

          {/* Main Split-Screen Workspace */}
            <main className="flex-1 max-w-370 w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT PANEL: Visual Query Builder */}
              <div className="lg:col-span-6 space-y-4">
                <section className="rounded-2xl border border-[#2B2520] bg-[#13110F]/95 p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] space-y-5">
                  {/* Section Title & Reset */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2B2520]">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-[#FF9F1C]" />
                      <h2 className="text-sm font-semibold tracking-wide text-[#F4EFEA]">
                        Query Blueprint
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs text-[#A89F96] hover:text-[#FF9F1C] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>

                  {/* Table Name & Script Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-7 space-y-2">
                      <label
                        htmlFor="table-name"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#A89F96]"
                      >
                        <Database className="w-3.5 h-3.5 text-[#2DD4BF]" />
                        ServiceNow Table Name
                      </label>
                      <input
                        id="table-name"
                        type="text"
                        value={tableName}
                        onChange={(e) => {
                          setSelectedPresetId("custom");
                          setTableName(e.target.value);
                        }}
                        placeholder="e.g., incident, cmdb_ci_server"
                        className="w-full rounded-xl border border-[#2B2520] bg-[#0B0A09] px-3.5 py-2.5 font-mono text-sm text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C] transition-colors"
                      />
                      {/* Quick table chips */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {COMMON_TABLES.map((tbl) => (
                          <button
                            key={tbl}
                            type="button"
                            onClick={() => {
                              setSelectedPresetId("custom");
                              setTableName(tbl);
                            }}
                            className={`px-2 py-0.5 rounded-md font-mono text-[11px] border transition-colors cursor-pointer ${tableName === tbl
                              ? "bg-[#FF9F1C]/15 border-[#FF9F1C]/50 text-[#FFD180]"
                              : "bg-[#1A1714] border-[#2B2520] text-[#A89F96] hover:text-[#F4EFEA]"
                              }`}
                          >
                            {tbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Script Type Segmented Control */}
                    <div className="sm:col-span-5 space-y-2">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-[#A89F96]">
                        <Layers className="w-3.5 h-3.5 text-[#FF9F1C]" />
                        API Class
                      </span>
                      <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B0A09] border border-[#2B2520]">
                        {(["GlideRecord", "GlideAggregate"] as ScriptType[]).map(
                          (type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                setSelectedPresetId("custom");
                                setScriptType(type);
                              }}
                              className={`py-2 px-2 rounded-lg font-mono text-xs font-medium transition-all cursor-pointer ${scriptType === type
                                ? "bg-[#FF9F1C] text-[#0B0A09] shadow-[0_0_18px_rgba(255,159,28,0.28)]"
                                : "text-[#A89F96] hover:text-[#F4EFEA]"
                                }`}
                            >
                              {type}
                            </button>
                          )
                        )}
                      </div>
                      <p className="text-[11px] text-[#6E655E] leading-snug">
                        {scriptType === "GlideRecord"
                          ? "Standard record iteration & CRUD queries."
                          : "Server-side COUNT & aggregate metrics."}
                      </p>
                    </div>
                  </div>

                  {/* Filter Conditions Pipeline */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#A89F96]">
                        Filter Conditions ({conditions.length})
                      </span>
                      <button
                        type="button"
                        onClick={addCondition}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FF9F1C]/15 text-[#FFD180] border border-[#FF9F1C]/40 hover:bg-[#FF9F1C]/25 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Filter
                      </button>
                    </div>

                    <div className="relative pl-5 space-y-2.5">
                      {/* Vertical Amber Flow Rail */}
                      <div
                        className="absolute left-2 top-3 bottom-3 w-0.5 bg-linear-to-b from-[#FF9F1C] via-[#FF9F1C]/40 to-[#2DD4BF]/50 rounded-full"
                        aria-hidden="true"
                      />

                      {conditions.map((cond, index) => {
                        const isUnary =
                          cond.operator === "ISEMPTY" ||
                          cond.operator === "ISNOTEMPTY";

                        return (
                          <div
                            key={cond.id ?? index}
                            className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-xl border border-[#2B2520] bg-[#1A1714]/85 p-2.5 hover:border-[#3D352E] transition-colors"
                          >
                            {/* Connector Node */}
                            <span
                              className="absolute -left-4.25 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#13110F] border-2 border-[#FF9F1C]"
                              aria-hidden="true"
                            />

                            <input
                              type="text"
                              aria-label={`Condition ${index + 1} field`}
                              value={cond.field}
                              onChange={(e) =>
                                updateCondition(index, { field: e.target.value })
                              }
                              placeholder="field_name"
                              className="sm:w-[34%] rounded-lg border border-[#2B2520] bg-[#0B0A09] px-2.5 py-1.5 font-mono text-xs text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C]"
                            />

                            <select
                              aria-label={`Condition ${index + 1} operator`}
                              value={cond.operator}
                              onChange={(e) =>
                                updateCondition(index, {
                                  operator: e.target.value as QueryOperator,
                                })
                              }
                              className="sm:w-[30%] rounded-lg border border-[#2B2520] bg-[#0B0A09] px-2 py-1.5 font-mono text-xs text-[#2DD4BF] focus:outline-none focus:border-[#FF9F1C] cursor-pointer"
                            >
                              {OPERATORS.map((op) => (
                                <option key={op.value} value={op.value}>
                                  {op.label}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              aria-label={`Condition ${index + 1} value`}
                              value={isUnary ? "" : cond.value}
                              disabled={isUnary}
                              onChange={(e) =>
                                updateCondition(index, { value: e.target.value })
                              }
                              placeholder={isUnary ? "No value needed" : "value"}
                              className="flex-1 min-w-0 rounded-lg border border-[#2B2520] bg-[#0B0A09] px-2.5 py-1.5 font-mono text-xs text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C] disabled:opacity-40 disabled:cursor-not-allowed"
                            />

                            <button
                              type="button"
                              onClick={() => removeCondition(index)}
                              aria-label={`Remove condition ${index + 1}`}
                              className="self-end sm:self-center p-1.5 rounded-lg text-[#6E655E] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Query Modifiers: Active Only, Order By, Limit */}
                  <div className="pt-3 border-t border-[#2B2520] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={activeOnly}
                        onClick={() => {
                          setSelectedPresetId("custom");
                          setActiveOnly((v) => !v);
                        }}
                        className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all cursor-pointer ${activeOnly
                          ? "bg-[#2DD4BF]/10 border-[#2DD4BF]/45 text-[#2DD4BF]"
                          : "bg-[#0B0A09] border-[#2B2520] text-[#A89F96]"
                          }`}
                      >
                        <span>Active Records Only</span>
                        <span
                          className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${activeOnly ? "bg-[#2DD4BF]" : "bg-[#2B2520]"
                            }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full bg-[#0B0A09] transition-transform ${activeOnly ? "translate-x-3.5" : "translate-x-0"
                              }`}
                          />
                        </span>
                      </button>
                    </div>

                    <div className="sm:col-span-5 space-y-1.5">
                      <label
                        htmlFor="order-by"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#A89F96]"
                      >
                        <ArrowUpDown className="w-3 h-3 text-[#FF9F1C]" />
                        Order By Field
                      </label>
                      <input
                        id="order-by"
                        type="text"
                        value={orderBy}
                        onChange={(e) => {
                          setSelectedPresetId("custom");
                          setOrderBy(e.target.value);
                        }}
                        placeholder="e.g., sys_created_on"
                        className="w-full rounded-xl border border-[#2B2520] bg-[#0B0A09] px-3 py-2 font-mono text-xs text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C]"
                      />
                    </div>

                    <div className="sm:col-span-3 space-y-1.5">
                      <label
                        htmlFor="query-limit"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#A89F96]"
                      >
                        <Hash className="w-3 h-3 text-[#FF9F1C]" />
                        Max Limit
                      </label>
                      <input
                        id="query-limit"
                        type="number"
                        min={1}
                        max={10000}
                        value={limitInput}
                        onChange={(e) => {
                          setSelectedPresetId("custom");
                          setLimitInput(e.target.value);
                        }}
                        placeholder="50"
                        className="w-full rounded-xl border border-[#2B2520] bg-[#0B0A09] px-3 py-2 font-mono text-xs text-[#F4EFEA] placeholder:text-[#6E655E] focus:outline-none focus:border-[#FF9F1C]"
                      />
                    </div>
                  </div>
                </section>

                {/* Cloudflare D1 Saved Query Vault */}
                <SavedQueriesPanel
                  items={savedQueries}
                  backend={storageBackend}
                  isLoading={isLoadingSaved}
                  onSave={handleSaveQuery}
                  onLoad={(item) => {
                    setSelectedPresetId("custom");
                    applyConfig(item.config);
                  }}
                  onDelete={handleDeleteSavedQuery}
                />
              </div>

              {/* RIGHT PANEL: Live Code Preview */}
              <div className="lg:col-span-6 lg:sticky lg:top-20 lg:h-[calc(100vh-6.5rem)]">
                <CodePreview
                  standardScript={generated.standard}
                  encodedScript={generated.encoded}
                  encodedQueryString={generated.encodedQueryString}
                  tableName={tableName}
                  scriptType={scriptType}
                />
              </div>
            </main>
        </div>
        );
}
