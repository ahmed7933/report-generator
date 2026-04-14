"use client";

import React from "react";
import { Objective } from "@/types";

interface ReportPreviewProps {
  marketerName: string;
  reportDate: string;
  objectives: Objective[];
}

export default function ReportPreview({
  marketerName,
  reportDate,
  objectives,
}: ReportPreviewProps) {
  const totalSpend = objectives.reduce((sum, o) => sum + o.spend, 0);
  const totalLeads = objectives.reduce((sum, o) => sum + o.leads, 0);
  const avgCPL = totalLeads > 0 ? totalSpend / totalLeads : 0;

  const formatNumber = (num: number) =>
    num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const formatInt = (num: number) => num.toLocaleString("en-US");

  // Build a flat list of screenshot pages: { objective, screenshotSrc, screenshotIndex }
  const screenshotPages: {
    obj: Objective;
    objIndex: number;
    src: string;
    screenshotIndex: number;
    pageNumber: number;
  }[] = [];

  let pageCounter = 2; // page 1 is the summary
  objectives.forEach((obj, objIndex) => {
    obj.screenshots.forEach((src, screenshotIndex) => {
      screenshotPages.push({
        obj,
        objIndex,
        src,
        screenshotIndex,
        pageNumber: pageCounter++,
      });
    });
  });

  return (
    <div
      id="report-content"
      className="bg-white text-[#1a1a2e] mx-auto shadow-2xl"
      style={{
        width: "210mm",
        fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
      }}
    >
      {/* ===== PAGE 1 — Summary ===== */}
      <div
        style={{ padding: "14mm 16mm" }}
        className="flex flex-col"
      >
        {/* Header */}
        <div className="mb-8">
          {/* Top accent bar */}
          <div
            className="h-1.5 rounded-full mb-8"
            style={{
              background: "linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
            }}
          />

          <div className="flex items-end justify-between">
            <div>
              <h1
                className="font-extrabold tracking-tight text-[#1a1a2e]"
                style={{ fontSize: "28px", lineHeight: "1.1" }}
              >
                Performance<br />Marketing Report
              </h1>
              <p
                className="mt-3 font-medium"
                style={{ fontSize: "14px", color: "#6366f1" }}
              >
                {marketerName || "Marketer Name"}
              </p>
            </div>
            <div className="text-right">
              <p style={{ fontSize: "13px", color: "#6b7280" }}>Report Date</p>
              <p
                className="font-semibold"
                style={{ fontSize: "15px", color: "#1a1a2e" }}
              >
                {reportDate || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Overall Summary Section */}
        <div className="mb-8">
          <h2
            className="font-bold uppercase tracking-widest mb-4"
            style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.12em" }}
          >
            Overall Summary
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {/* Total Spend Card */}
            <div
              className="rounded-xl p-5"
              style={{
                background: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
                border: "1px solid #c7d2fe",
              }}
            >
              <p
                className="uppercase tracking-wider font-semibold mb-1"
                style={{ fontSize: "10px", color: "#6366f1" }}
              >
                Total Spend
              </p>
              <p
                className="font-extrabold"
                style={{ fontSize: "24px", color: "#1a1a2e" }}
              >
                {formatNumber(totalSpend)}
              </p>
              <p style={{ fontSize: "11px", color: "#6b7280" }}>EGP</p>
            </div>

            {/* Total Leads Card */}
            <div
              className="rounded-xl p-5"
              style={{
                background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
                border: "1px solid #bbf7d0",
              }}
            >
              <p
                className="uppercase tracking-wider font-semibold mb-1"
                style={{ fontSize: "10px", color: "#16a34a" }}
              >
                Total Leads
              </p>
              <p
                className="font-extrabold"
                style={{ fontSize: "24px", color: "#1a1a2e" }}
              >
                {formatInt(totalLeads)}
              </p>
              <p style={{ fontSize: "11px", color: "#6b7280" }}>Leads</p>
            </div>

            {/* Average CPL Card */}
            <div
              className="rounded-xl p-5"
              style={{
                background: "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
                border: "1px solid #e9d5ff",
              }}
            >
              <p
                className="uppercase tracking-wider font-semibold mb-1"
                style={{ fontSize: "10px", color: "#9333ea" }}
              >
                Average CPL
              </p>
              <p
                className="font-extrabold"
                style={{ fontSize: "24px", color: "#1a1a2e" }}
              >
                {totalLeads > 0 ? formatNumber(avgCPL) : "—"}
              </p>
              <p style={{ fontSize: "11px", color: "#6b7280" }}>EGP / Lead</p>
            </div>
          </div>
        </div>

        {/* Objectives Breakdown Table */}
        <div>
          <h2
            className="font-bold uppercase tracking-widest mb-4"
            style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.12em" }}
          >
            Campaign Breakdown
          </h2>

          {objectives.length === 0 ? (
            <div
              className="text-center py-12 rounded-xl"
              style={{ background: "#f8fafc", border: "1px dashed #e2e8f0" }}
            >
              <p style={{ fontSize: "13px", color: "#94a3b8" }}>
                No objectives added yet
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl" style={{ border: "1px solid #e2e8f0" }}>
              <table className="w-full" style={{ fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th
                      className="text-left font-semibold py-3 px-4"
                      style={{ color: "#475569", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}
                    >
                      Objective
                    </th>
                    <th
                      className="text-right font-semibold py-3 px-4"
                      style={{ color: "#475569", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}
                    >
                      Spend (EGP)
                    </th>
                    <th
                      className="text-right font-semibold py-3 px-4"
                      style={{ color: "#475569", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}
                    >
                      Leads
                    </th>
                    <th
                      className="text-right font-semibold py-3 px-4"
                      style={{ color: "#475569", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}
                    >
                      CPL (EGP)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {objectives.map((obj, i) => {
                    const cpl = obj.leads > 0 ? obj.spend / obj.leads : 0;
                    return (
                      <tr
                        key={obj.id}
                        style={{
                          borderTop: "1px solid #f1f5f9",
                          background: i % 2 === 1 ? "#fafbfc" : "white",
                        }}
                      >
                        <td className="py-3 px-4 font-medium" style={{ color: "#1e293b" }}>
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block w-2 h-2 rounded-full shrink-0"
                              style={{
                                background: `hsl(${(i * 60 + 240) % 360}, 65%, 55%)`,
                              }}
                            />
                            {obj.title || `Objective ${i + 1}`}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold" style={{ color: "#1e293b" }}>
                          {formatNumber(obj.spend)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold" style={{ color: "#1e293b" }}>
                          {formatInt(obj.leads)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className="inline-block px-2 py-0.5 rounded-md font-semibold"
                            style={{
                              fontSize: "12px",
                              background: obj.leads > 0 ? "#eef2ff" : "#f1f5f9",
                              color: obj.leads > 0 ? "#4f46e5" : "#94a3b8",
                            }}
                          >
                            {obj.leads > 0 ? formatNumber(cpl) : "—"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {/* Totals Row */}
                <tfoot>
                  <tr
                    style={{
                      borderTop: "2px solid #e2e8f0",
                      background: "#f8fafc",
                    }}
                  >
                    <td className="py-3 px-4 font-bold" style={{ color: "#1e293b" }}>
                      Total
                    </td>
                    <td className="py-3 px-4 text-right font-bold" style={{ color: "#1e293b" }}>
                      {formatNumber(totalSpend)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold" style={{ color: "#1e293b" }}>
                      {formatInt(totalLeads)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className="inline-block px-2.5 py-1 rounded-md font-bold"
                        style={{
                          fontSize: "12px",
                          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                          color: "white",
                        }}
                      >
                        {totalLeads > 0 ? formatNumber(avgCPL) : "—"}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-8">
          <div
            className="flex items-center justify-between pt-4"
            style={{ borderTop: "1px solid #e2e8f0" }}
          >
            <p style={{ fontSize: "10px", color: "#94a3b8" }}>
              Generated by Performance Marketing Report Generator
            </p>
            <p style={{ fontSize: "10px", color: "#94a3b8" }}>
              Page 1
            </p>
          </div>
        </div>
      </div>

      {/* ===== SCREENSHOT PAGES — one page per screenshot ===== */}
      {screenshotPages.map((page) => {
        const cpl = page.obj.leads > 0 ? page.obj.spend / page.obj.leads : 0;

        return (
          <div
            key={`${page.obj.id}-${page.screenshotIndex}`}
            className="pdf-page-break"
            style={{
              padding: "14mm 16mm",
              pageBreakBefore: "always",
              breakBefore: "page",
            }}
          >
            {/* Top accent bar */}
            <div
              className="h-1 rounded-full mb-6"
              style={{
                background: "linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
              }}
            />

            {/* Screenshot Header */}
            <div className="mb-6">
              <h2
                className="font-bold mb-1"
                style={{ fontSize: "18px", color: "#1a1a2e" }}
              >
                {page.obj.title || `Objective ${page.objIndex + 1}`}
              </h2>
              {page.obj.screenshots.length > 1 && (
                <p style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "12px" }}>
                  Screenshot {page.screenshotIndex + 1} of {page.obj.screenshots.length}
                </p>
              )}

              <div className="flex gap-4">
                <div
                  className="rounded-lg px-4 py-2.5"
                  style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}
                >
                  <span style={{ fontSize: "10px", color: "#6b7280" }} className="uppercase tracking-wider font-semibold">
                    Spend
                  </span>
                  <p className="font-bold" style={{ fontSize: "14px", color: "#1e293b" }}>
                    {formatNumber(page.obj.spend)} EGP
                  </p>
                </div>
                <div
                  className="rounded-lg px-4 py-2.5"
                  style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}
                >
                  <span style={{ fontSize: "10px", color: "#6b7280" }} className="uppercase tracking-wider font-semibold">
                    Leads
                  </span>
                  <p className="font-bold" style={{ fontSize: "14px", color: "#1e293b" }}>
                    {formatInt(page.obj.leads)}
                  </p>
                </div>
                <div
                  className="rounded-lg px-4 py-2.5"
                  style={{
                    background: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
                    border: "1px solid #c7d2fe",
                  }}
                >
                  <span style={{ fontSize: "10px", color: "#6366f1" }} className="uppercase tracking-wider font-semibold">
                    CPL
                  </span>
                  <p className="font-bold" style={{ fontSize: "14px", color: "#4f46e5" }}>
                    {page.obj.leads > 0 ? `${formatNumber(cpl)} EGP` : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Screenshot Image */}
            <div
              className="rounded-xl overflow-hidden flex items-center justify-center"
              style={{
                border: "1px solid #e2e8f0",
                background: "#f8fafc",
                maxHeight: "240mm",
              }}
            >
              <img
                src={page.src}
                alt={`Screenshot ${page.screenshotIndex + 1} - ${page.obj.title}`}
                style={{
                  maxHeight: "235mm",
                  maxWidth: "100%",
                  objectFit: "contain",
                }}
              />
            </div>

            {/* Page Footer */}
            <div
              className="flex items-center justify-between pt-4"
              style={{
                borderTop: "1px solid #e2e8f0",
                marginTop: "16px",
              }}
            >
              <p style={{ fontSize: "10px", color: "#94a3b8" }}>
                {marketerName} — {reportDate}
              </p>
              <p style={{ fontSize: "10px", color: "#94a3b8" }}>
                Page {page.pageNumber}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
