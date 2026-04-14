"use client";

import React, { useState, useCallback } from "react";
import { Download, FileText, Eye, PenLine } from "lucide-react";
import DataEntryForm from "@/components/DataEntryForm";
import ReportPreview from "@/components/ReportPreview";
import { Objective } from "@/types";

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "—";
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const [y, m, d] = isoDate.split("-");
  return `${d} ${months[parseInt(m) - 1]} ${y}`;
}

export default function Home() {
  const [marketerName, setMarketerName] = useState("Ahmed Alsharqawy");
  const [reportDate, setReportDate] = useState(toISODate(new Date()));
  const [objectives, setObjectives] = useState<Objective[]>([
    {
      id: crypto.randomUUID(),
      title: "Leads + Form",
      spend: 0,
      leads: 0,
      screenshots: [],
    },
  ]);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  const exportPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      // Dynamically import html2pdf to avoid SSR issues
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = html2pdfModule.default;

      const element = document.getElementById("report-content");
      if (!element) {
        alert("Report content not found!");
        return;
      }

      // Build filename: replace spaces with underscores
      const namePart = marketerName.trim().replace(/\s+/g, "_");
      const displayDate = formatDisplayDate(reportDate);
      const datePart = displayDate.replace(/\s+/g, "_");
      const filename = `${namePart}_${datePart}.pdf`;

      const opt = {
        margin: 0,
        filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          letterRendering: true,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait" as const,
        },
        pagebreak: {
          mode: ["css", "legacy"] as string[],
          before: ".pdf-page-break",
        },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF export error:", error);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }, [marketerName, reportDate]);

  const totalSpend = objectives.reduce((sum, o) => sum + o.spend, 0);
  const totalLeads = objectives.reduce((sum, o) => sum + o.leads, 0);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* ===== TOP NAVBAR ===== */}
      <header className="shrink-0 bg-card border-b border-border px-4 sm:px-6 py-3 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground leading-tight">
              Report Generator
            </h1>
            <p className="text-xs text-muted hidden sm:block">
              Performance Marketing
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card-hover">
            <span className="text-muted">Spend:</span>
            <span className="font-semibold text-foreground">
              {totalSpend.toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card-hover">
            <span className="text-muted">Leads:</span>
            <span className="font-semibold text-foreground">
              {totalLeads.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10">
            <span className="text-accent/70">Avg CPL:</span>
            <span className="font-semibold text-accent">
              {totalLeads > 0
                ? (totalSpend / totalLeads).toFixed(2)
                : "—"}{" "}
              EGP
            </span>
          </div>
        </div>

        {/* Export Button */}
        <button
          onClick={exportPDF}
          disabled={isExporting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                     bg-accent text-white shadow-lg shadow-accent/25
                     hover:bg-accent-hover hover:shadow-accent/40
                     active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">
            {isExporting ? "Exporting..." : "Export PDF"}
          </span>
        </button>
      </header>

      {/* ===== MOBILE TAB SWITCHER ===== */}
      <div className="lg:hidden shrink-0 flex border-b border-border bg-card">
        <button
          onClick={() => setActiveTab("edit")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors
            ${activeTab === "edit"
              ? "text-accent border-b-2 border-accent bg-accent/5"
              : "text-muted hover:text-foreground"
            }`}
        >
          <PenLine className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors
            ${activeTab === "preview"
              ? "text-accent border-b-2 border-accent bg-accent/5"
              : "text-muted hover:text-foreground"
            }`}
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Data Entry */}
        <aside
          className={`w-full lg:w-[420px] xl:w-[460px] shrink-0 border-r border-border bg-card overflow-hidden flex flex-col
            ${activeTab === "edit" ? "flex" : "hidden lg:flex"}`}
        >
          <DataEntryForm
            marketerName={marketerName}
            setMarketerName={setMarketerName}
            reportDate={reportDate}
            setReportDate={setReportDate}
            objectives={objectives}
            setObjectives={setObjectives}
          />
        </aside>

        {/* Right Panel: Live Preview */}
        <main
          className={`flex-1 overflow-auto bg-[#0c0d14] p-4 sm:p-6 lg:p-8
            ${activeTab === "preview" ? "block" : "hidden lg:block"}`}
        >
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card-hover/50 text-xs text-muted">
              <Eye className="w-3.5 h-3.5" />
              Live Preview — A4 Format
            </div>
          </div>
          <div className="flex justify-center">
            <div className="transform origin-top scale-[0.48] sm:scale-[0.55] md:scale-[0.65] lg:scale-[0.52] xl:scale-[0.62] 2xl:scale-[0.72]">
              <ReportPreview
                marketerName={marketerName}
                reportDate={formatDisplayDate(reportDate)}
                objectives={objectives}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
