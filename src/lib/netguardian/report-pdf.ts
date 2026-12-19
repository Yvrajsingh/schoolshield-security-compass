import type { ReportDocument } from "./types";
import { DEMO_LABEL } from "./sample-data";
import { formatDateTime } from "./format";

const CYAN: [number, number, number] = [0, 200, 255];
const NAVY: [number, number, number] = [8, 13, 25];
const SLATE: [number, number, number] = [71, 85, 105];

/** Builds the PDF in the browser from a stored report snapshot. */
export async function buildReportPdf(doc: ReportDocument): Promise<Blob> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 48;

  // Cover page
  pdf.setFillColor(...NAVY);
  pdf.rect(0, 0, W, H, "F");
  pdf.setFillColor(...CYAN);
  pdf.rect(M, 150, 56, 4, "F");
  pdf.setTextColor(...CYAN);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.text("NETGUARDIAN", M, 132);
  pdf.setTextColor(248, 250, 252);
  pdf.setFontSize(30);
  pdf.text(pdf.splitTextToSize(doc.title, W - M * 2) as string[], M, 210);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(12);
  pdf.setTextColor(148, 163, 184);
  pdf.text(doc.subtitle, M, 300);
  pdf.setTextColor(248, 250, 252);
  pdf.text(`Organisation: ${doc.organisation}`, M, 350);
  pdf.text(`Report ID: ${doc.reportId}`, M, 370);
  pdf.text(`Generated: ${formatDateTime(doc.generatedAt)}`, M, 390);
  pdf.setDrawColor(245, 158, 11);
  pdf.setLineWidth(1);
  pdf.roundedRect(M, 440, W - M * 2, 74, 6, 6, "S");
  pdf.setTextColor(245, 158, 11);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text(DEMO_LABEL, M + 16, 464);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(226, 232, 240);
  pdf.text(
    pdf.splitTextToSize(
      "Every finding in this report is fictional. It does not describe actual vulnerabilities at any school. No systems were scanned.",
      W - M * 2 - 32,
    ) as string[],
    M + 16,
    482,
  );
  pdf.setTextColor(...CYAN);
  pdf.setFontSize(11);
  pdf.text("Detect. Analyse. Protect.", M, H - 60);

  // Body
  pdf.addPage();
  let y = 72;
  const ensure = (space: number) => {
    if (y + space > H - 64) {
      pdf.addPage();
      y = 72;
    }
  };

  for (const section of doc.sections) {
    ensure(70);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(...NAVY);
    pdf.text(section.heading, M, y);
    pdf.setDrawColor(...CYAN);
    pdf.setLineWidth(1.5);
    pdf.line(M, y + 6, M + 36, y + 6);
    y += 26;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(...SLATE);

    for (const p of section.paragraphs ?? []) {
      const lines = pdf.splitTextToSize(p, W - M * 2) as string[];
      ensure(lines.length * 14 + 6);
      pdf.text(lines, M, y);
      y += lines.length * 14 + 6;
    }
    for (const b of section.bullets ?? []) {
      const lines = pdf.splitTextToSize(b, W - M * 2 - 14) as string[];
      ensure(lines.length * 14 + 4);
      pdf.text("•", M, y);
      pdf.text(lines, M + 14, y);
      y += lines.length * 14 + 4;
    }
    if (section.table) {
      autoTable(pdf, {
        startY: y,
        head: [section.table.head],
        body: section.table.rows.length > 0 ? section.table.rows : [["No records", ...section.table.head.slice(1).map(() => "")]],
        margin: { left: M, right: M, top: 72, bottom: 64 },
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 5, textColor: [30, 41, 59], lineColor: [226, 232, 240], lineWidth: 0.5, overflow: "linebreak" },
        headStyles: { fillColor: NAVY, textColor: [248, 250, 252], fontStyle: "bold" },
        alternateRowStyles: { fillColor: [246, 248, 251] },
      });
      const last = (pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
      y = (last?.finalY ?? y) + 14;
    }
    y += 14;
  }

  // Header and footer on every body page
  const pages = pdf.getNumberOfPages();
  for (let i = 2; i <= pages; i += 1) {
    pdf.setPage(i);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(180, 83, 9);
    pdf.text(`${DEMO_LABEL} · FICTIONAL · NOT ACTUAL SCHOOL VULNERABILITIES`, M, 36);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...SLATE);
    pdf.text(`NetGuardian · ${doc.title} · ${doc.reportId}`, M, H - 30);
    pdf.text(`Page ${i - 1} of ${pages - 1}`, W - M, H - 30, { align: "right" });
  }

  return pdf.output("blob");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
