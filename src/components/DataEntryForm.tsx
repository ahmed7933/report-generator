"use client";

import React, { useCallback, useRef, useState } from "react";
import { Plus, Trash2, ImageIcon, X, ClipboardPaste, ChevronDown } from "lucide-react";
import { Objective } from "@/types";

const OBJECTIVE_PRESETS = [
  "Leads Form",
  "Leads Message",
  "Leads WhatsApp",
  "Conversion",
] as const;

interface DataEntryFormProps {
  marketerName: string;
  setMarketerName: (v: string) => void;
  reportDate: string;
  setReportDate: (v: string) => void;
  objectives: Objective[];
  setObjectives: React.Dispatch<React.SetStateAction<Objective[]>>;
}

export default function DataEntryForm({
  marketerName,
  setMarketerName,
  reportDate,
  setReportDate,
  objectives,
  setObjectives,
}: DataEntryFormProps) {
  // Track which objectives are in "custom" title mode
  const [customTitleMode, setCustomTitleMode] = useState<Record<string, boolean>>({});
  const pasteZoneRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const addObjective = () => {
    const newObj: Objective = {
      id: crypto.randomUUID(),
      title: "",
      spend: 0,
      leads: 0,
      screenshots: [],
    };
    setObjectives((prev) => [...prev, newObj]);
  };

  const removeObjective = (id: string) => {
    setObjectives((prev) => prev.filter((o) => o.id !== id));
    setCustomTitleMode((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const updateObjective = (
    id: string,
    field: "title" | "spend" | "leads",
    value: string | number
  ) => {
    setObjectives((prev) =>
      prev.map((o) => (o.id === id ? { ...o, [field]: value } : o))
    );
  };

  const handleTitleSelect = (id: string, value: string) => {
    if (value === "__custom__") {
      setCustomTitleMode((prev) => ({ ...prev, [id]: true }));
      updateObjective(id, "title", "");
    } else {
      setCustomTitleMode((prev) => ({ ...prev, [id]: false }));
      updateObjective(id, "title", value);
    }
  };

  const addScreenshotFromBase64 = useCallback(
    (id: string, base64: string) => {
      setObjectives((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, screenshots: [...o.screenshots, base64] }
            : o
        )
      );
    },
    [setObjectives]
  );

  const addScreenshots = (id: string, files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        addScreenshotFromBase64(id, reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePaste = useCallback(
    (id: string, e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      let hasImage = false;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          hasImage = true;
          const file = item.getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              addScreenshotFromBase64(id, reader.result as string);
            };
            reader.readAsDataURL(file);
          }
        }
      }
      if (hasImage) {
        e.preventDefault();
      }
    },
    [addScreenshotFromBase64]
  );

  const removeScreenshot = (objId: string, screenshotIndex: number) => {
    setObjectives((prev) =>
      prev.map((o) =>
        o.id === objId
          ? { ...o, screenshots: o.screenshots.filter((_, i) => i !== screenshotIndex) }
          : o
      )
    );
  };

  const isCustomTitle = (obj: Objective) => {
    if (customTitleMode[obj.id]) return true;
    // If the title doesn't match any preset, it's custom
    if (obj.title && !OBJECTIVE_PRESETS.includes(obj.title as typeof OBJECTIVE_PRESETS[number])) {
      return true;
    }
    return false;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse-glow" />
          Report Configuration
        </h2>
        <p className="text-sm text-muted mt-1">
          Fill in the details below to generate your report
        </p>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Marketer Info Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Marketer Info
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor="marketerName"
              className="block text-sm font-medium text-foreground/80"
            >
              Marketer Name
            </label>
            <input
              id="marketerName"
              type="text"
              value={marketerName}
              onChange={(e) => setMarketerName(e.target.value)}
              placeholder="Enter marketer name"
              className="w-full px-3.5 py-2.5 rounded-lg bg-input-bg border border-input-border
                         text-foreground text-sm placeholder:text-muted/60
                         focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reportDate"
              className="block text-sm font-medium text-foreground/80"
            >
              Report Date
            </label>
            <input
              id="reportDate"
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-input-bg border border-input-border
                         text-foreground text-sm placeholder:text-muted/60
                         focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus
                         [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Objectives Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Campaign Objectives
            </h3>
            <span className="text-xs text-muted bg-card-hover px-2 py-0.5 rounded-full">
              {objectives.length} {objectives.length === 1 ? "item" : "items"}
            </span>
          </div>

          {objectives.length === 0 && (
            <div className="text-center py-10 border border-dashed border-border rounded-xl">
              <ImageIcon className="w-8 h-8 text-muted/40 mx-auto mb-3" />
              <p className="text-sm text-muted">No objectives added yet</p>
              <p className="text-xs text-muted/60 mt-1">
                Click the button below to get started
              </p>
            </div>
          )}

          <div className="space-y-4">
            {objectives.map((obj, index) => (
              <div
                key={obj.id}
                className="animate-fade-in bg-card-hover/50 border border-border rounded-xl p-4 space-y-3
                           hover:border-accent/30 group"
              >
                {/* Objective Header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-accent">
                    Objective #{index + 1}
                  </span>
                  <button
                    onClick={() => removeObjective(obj.id)}
                    className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10
                               opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove objective"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Title — Dropdown with presets + Custom option */}
                <div className="space-y-2">
                  <div className="relative">
                    <select
                      value={isCustomTitle(obj) ? "__custom__" : obj.title}
                      onChange={(e) => handleTitleSelect(obj.id, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-input-bg border border-input-border
                                 text-foreground text-sm appearance-none
                                 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus
                                 cursor-pointer"
                    >
                      <option value="" disabled>
                        Select objective type...
                      </option>
                      {OBJECTIVE_PRESETS.map((preset) => (
                        <option key={preset} value={preset}>
                          {preset}
                        </option>
                      ))}
                      <option value="__custom__">✏️ Custom name...</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                  </div>

                  {/* Custom title input — only shown when "Custom" is selected */}
                  {isCustomTitle(obj) && (
                    <input
                      type="text"
                      value={obj.title}
                      onChange={(e) =>
                        updateObjective(obj.id, "title", e.target.value)
                      }
                      placeholder="Enter custom objective name..."
                      autoFocus
                      className="w-full px-3 py-2 rounded-lg bg-input-bg border border-accent/30
                                 text-foreground text-sm placeholder:text-muted/60
                                 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus"
                    />
                  )}
                </div>

                {/* Spend & Leads Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-muted">Spend (EGP)</label>
                    <input
                      type="number"
                      value={obj.spend || ""}
                      onChange={(e) =>
                        updateObjective(
                          obj.id,
                          "spend",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      className="w-full px-3 py-2 rounded-lg bg-input-bg border border-input-border
                                 text-foreground text-sm placeholder:text-muted/60
                                 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-muted">Leads</label>
                    <input
                      type="number"
                      value={obj.leads || ""}
                      onChange={(e) =>
                        updateObjective(
                          obj.id,
                          "leads",
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="0"
                      min="0"
                      step="1"
                      className="w-full px-3 py-2 rounded-lg bg-input-bg border border-input-border
                                 text-foreground text-sm placeholder:text-muted/60
                                 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-input-focus"
                    />
                  </div>
                </div>

                {/* CPL Display */}
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-accent/5 border border-accent/10">
                  <span className="text-xs text-muted">CPL</span>
                  <span className="text-sm font-semibold text-accent">
                    {obj.leads > 0
                      ? `${(obj.spend / obj.leads).toFixed(2)} EGP`
                      : "—"}
                  </span>
                </div>

                {/* Screenshot Upload + Paste Zone */}
                <div className="space-y-2">
                  {/* Upload button */}
                  <label className="file-upload-btn flex items-center gap-2 px-3 py-2 rounded-lg
                                    bg-input-bg border border-input-border text-sm text-muted
                                    hover:text-foreground hover:border-accent/30 cursor-pointer">
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {obj.screenshots.length > 0
                        ? `${obj.screenshots.length} screenshot${obj.screenshots.length > 1 ? "s" : ""} — click to add more`
                        : "Upload screenshots"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = e.target.files;
                        if (files && files.length > 0) {
                          addScreenshots(obj.id, files);
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {/* Paste zone */}
                  <div
                    ref={(el) => { pasteZoneRefs.current[obj.id] = el; }}
                    tabIndex={0}
                    onPaste={(e) => handlePaste(obj.id, e)}
                    className="flex items-center justify-center gap-2 px-3 py-3 rounded-lg
                               border-2 border-dashed border-border text-xs text-muted
                               hover:border-accent/30 hover:text-accent/70
                               focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20
                               cursor-pointer select-none"
                    onClick={() => pasteZoneRefs.current[obj.id]?.focus()}
                  >
                    <ClipboardPaste className="w-4 h-4 shrink-0" />
                    <span>Click here &amp; press Ctrl+V to paste screenshot</span>
                  </div>
                </div>

                {/* Screenshot Thumbnails Grid */}
                {obj.screenshots.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {obj.screenshots.map((src, sIdx) => (
                      <div
                        key={sIdx}
                        className="relative rounded-lg overflow-hidden border border-border group/thumb"
                      >
                        <img
                          src={src}
                          alt={`Screenshot ${sIdx + 1} for ${obj.title || "objective"}`}
                          className="w-full h-20 object-cover"
                        />
                        <button
                          onClick={() => removeScreenshot(obj.id, sIdx)}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-black/60 text-white
                                     opacity-0 group-hover/thumb:opacity-100 transition-opacity
                                     hover:bg-danger"
                          title="Remove screenshot"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Objective Button */}
          <button
            onClick={addObjective}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                       border-2 border-dashed border-border text-muted text-sm font-medium
                       hover:border-accent/50 hover:text-accent hover:bg-accent/5
                       active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Add Objective
          </button>
        </div>
      </div>
    </div>
  );
}
