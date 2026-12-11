"use client";

import { useEffect, useRef, useState } from "react";

import { trackCalculatorEvent } from "@/lib/analytics";

export type ExportLine = {
  label: string;
  value: string;
};

export type ExportPanelProps = {
  title: string;
  filename: string;
  lines: ExportLine[];
  url: string;
  /** Hide the lines table (when the caller renders its own report preview). */
  hideLines?: boolean;
  /** Render only the button row + status (for embedding inside a results card). */
  bare?: boolean;
  /** Calculator slug for analytics events only (no user data). Defaults to "unknown". */
  calculatorName?: string;
};

/** Brand colours, matching the Ceruv CSS variables in globals.css. */
const INK = "#0f1524";
const MUTED = "#4b5563";
const GREEN = "#4f46e5";
const LINE = "#e6eaf0";
const IMAGE_WIDTH = 960;
const PADDING = 48;

function safeFilename(filename: string): string {
  const cleaned = filename.replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned === "" ? "ceruv-result" : cleaned;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(value: string): string {
  return escapeXml(value);
}

/** Word-wrap text to a pixel width on a canvas context. */
function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const rows: string[] = [];
  let row = "";
  for (const word of words) {
    const candidate = row === "" ? word : `${row} ${word}`;
    if (ctx.measureText(candidate).width <= maxWidth || row === "") {
      row = candidate;
    } else {
      rows.push(row);
      row = word;
    }
  }
  if (row !== "") rows.push(row);
  return rows;
}

/** Word-wrap text to an approximate pixel width (for SVG, where there is no measureText). */
function wrapApproxText(text: string, fontSize: number, maxWidth: number): string[] {
  const maxChars = Math.max(8, Math.floor(maxWidth / (fontSize * 0.55)));
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const rows: string[] = [];
  let row = "";
  for (const word of words) {
    const candidate = row === "" ? word : `${row} ${word}`;
    if (candidate.length <= maxChars || row === "") {
      row = candidate;
    } else {
      rows.push(row);
      row = word;
    }
  }
  if (row !== "") rows.push(row);
  return rows;
}

function downloadBlob(blob: Blob, downloadName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = downloadName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

function buildSvg(title: string, lines: ExportLine[], url: string): { svg: string; height: number } {
  const contentWidth = IMAGE_WIDTH - PADDING * 2;
  const titleRows = wrapApproxText(title, 36, contentWidth);
  const lineRows = lines.map((line) => ({
    label: wrapApproxText(line.label, 20, contentWidth),
    value: wrapApproxText(line.value, 28, contentWidth),
  }));
  const height =
    PADDING + 36 + 24 + titleRows.length * 44 + 32 + lineRows.reduce((sum, l) => sum + l.label.length * 26 + l.value.length * 36 + 28, 0) + 56 + PADDING;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${IMAGE_WIDTH}" height="${height}" viewBox="0 0 ${IMAGE_WIDTH} ${height}" role="img" aria-label="${escapeXml(title)}">`,
  );
  parts.push(`<rect width="100%" height="100%" fill="#ffffff"/>`);
  let y = PADDING + 28;
  parts.push(`<text x="${PADDING}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${GREEN}">Ceruv</text>`);
  y += 52;
  for (const row of titleRows) {
    parts.push(`<text x="${PADDING}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" fill="${INK}">${escapeXml(row)}</text>`);
    y += 44;
  }
  y += 8;
  parts.push(`<line x1="${PADDING}" y1="${y}" x2="${IMAGE_WIDTH - PADDING}" y2="${y}" stroke="${LINE}" stroke-width="1"/>`);
  y += 40;
  for (const entry of lineRows) {
    for (const row of entry.label) {
      parts.push(`<text x="${PADDING}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="600" fill="${MUTED}">${escapeXml(row)}</text>`);
      y += 26;
    }
    for (const row of entry.value) {
      parts.push(`<text x="${PADDING}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${INK}">${escapeXml(row)}</text>`);
      y += 36;
    }
    y += 28;
  }
  parts.push(`<text x="${PADDING}" y="${height - PADDING}" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="${MUTED}">${escapeXml(url)}</text>`);
  parts.push("</svg>");
  return { svg: parts.join("\n"), height };
}

export function ExportPanel(props: ExportPanelProps) {
  const { title, filename, lines, url, hideLines = false, bare = false, calculatorName = "unknown" } = props;
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current);
    };
  }, []);

  function showCopied(message: string): void {
    setCopied(true);
    setStatus(message);
    if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  async function copyLinkFallback(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      // Fallback for browsers without async clipboard access.
      try {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        textarea.remove();
        return ok;
      } catch {
        return false;
      }
    }
  }

  async function handleCopyLink(): Promise<void> {
    const ok = await copyLinkFallback();
    if (ok) {
      trackCalculatorEvent("calculator_result_copy", { calculator: calculatorName });
      showCopied("Link copied");
    } else {
      setStatus("Copy failed — please copy the link from the address bar.");
    }
  }

  function renderCanvas(): HTMLCanvasElement | null {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const contentWidth = IMAGE_WIDTH - PADDING * 2;
    ctx.font = "700 36px Arial, Helvetica, sans-serif";
    const titleRows = wrapCanvasText(ctx, title, contentWidth);
    const lineRows = lines.map((line) => {
      ctx.font = "600 20px Arial, Helvetica, sans-serif";
      const labelRows = wrapCanvasText(ctx, line.label, contentWidth);
      ctx.font = "700 28px Arial, Helvetica, sans-serif";
      const valueRows = wrapCanvasText(ctx, line.value, contentWidth);
      return { labelRows, valueRows };
    });
    const height =
      PADDING + 36 + 24 + titleRows.length * 44 + 32 + lineRows.reduce((sum, l) => sum + l.labelRows.length * 26 + l.valueRows.length * 36 + 28, 0) + 56 + PADDING;

    canvas.width = IMAGE_WIDTH;
    canvas.height = height;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let y = PADDING + 28;
    ctx.fillStyle = GREEN;
    ctx.font = "700 28px Arial, Helvetica, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Ceruv", PADDING, y);
    y += 52;
    ctx.fillStyle = INK;
    ctx.font = "700 36px Arial, Helvetica, sans-serif";
    for (const row of titleRows) {
      ctx.fillText(row, PADDING, y);
      y += 44;
    }
    y += 8;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PADDING, y);
    ctx.lineTo(IMAGE_WIDTH - PADDING, y);
    ctx.stroke();
    y += 40;
    for (const entry of lineRows) {
      ctx.fillStyle = MUTED;
      ctx.font = "600 20px Arial, Helvetica, sans-serif";
      for (const row of entry.labelRows) {
        ctx.fillText(row, PADDING, y);
        y += 26;
      }
      ctx.fillStyle = INK;
      ctx.font = "700 28px Arial, Helvetica, sans-serif";
      for (const row of entry.valueRows) {
        ctx.fillText(row, PADDING, y);
        y += 36;
      }
      y += 28;
    }
    ctx.fillStyle = MUTED;
    ctx.font = "18px Arial, Helvetica, sans-serif";
    ctx.fillText(url, PADDING, height - PADDING);
    return canvas;
  }

  function handleDownloadPng(): void {
    const canvas = renderCanvas();
    if (!canvas) {
      setStatus("PNG download is not supported in this browser.");
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        setStatus("PNG download failed — please try again.");
        return;
      }
      downloadBlob(blob, `${safeFilename(filename)}.png`);
      trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "png" });
      setStatus("PNG downloaded");
    }, "image/png");
  }

  function handleDownloadJpg(): void {
    const canvas = renderCanvas();
    if (!canvas) {
      setStatus("JPG download is not supported in this browser.");
      return;
    }
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setStatus("JPG download failed — please try again.");
          return;
        }
        downloadBlob(blob, `${safeFilename(filename)}.jpg`);
        trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "jpg" });
        setStatus("JPG downloaded");
      },
      "image/jpeg",
      0.92,
    );
  }

  /** Opens the report in a new window so the browser can save it as a PDF. */
  function handleDownloadPdf(): void {
    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (!printWindow) {
      setStatus("Please allow pop-ups for this site to download the PDF summary.");
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "pdf" });
    setStatus("PDF summary opened — choose Save as PDF in your browser.");
  }

  function buildPrintHtml(): string {
    const rows = lines
      .map(
        (line) =>
          `<tr><th scope="row" style="text-align:left;padding:10px 0;border-bottom:1px solid #e6eaf0;color:#4b5563;font-weight:600;">${escapeHtml(line.label)}</th><td style="text-align:right;padding:10px 0;border-bottom:1px solid #e6eaf0;font-weight:700;">${escapeHtml(line.value)}</td></tr>`,
      )
      .join("");
    return (
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)} — Ceruv</title>` +
      `<style>body{font-family:Arial,Helvetica,sans-serif;color:#0f1524;max-width:640px;margin:48px auto;padding:0 24px;}h1{font-size:28px;margin:8px 0 24px;}p{color:#4b5563;}table{width:100%;border-collapse:collapse;}</style></head>` +
      `<body><p style="color:#4f46e5;font-weight:700;margin:0;">Ceruv</p><h1>${escapeHtml(title)}</h1>` +
      `<table>${rows}</table><p>${escapeHtml(url)}</p></body></html>`
    );
  }

  function handleDownloadSvg(): void {
    const { svg } = buildSvg(title, lines, url);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, `${safeFilename(filename)}.svg`);
    trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "svg" });
    setStatus("SVG downloaded");
  }

  function handleDownloadCsv(): void {
    const csvCell = (value: string): string =>
      /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
    const csv = ["Label,Value", ...lines.map((line) => `${csvCell(line.label)},${csvCell(line.value)}`)].join(
      "\r\n",
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    downloadBlob(blob, `${safeFilename(filename)}.csv`);
    trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "csv" });
    setStatus("CSV downloaded");
  }

  function handlePrint(): void {
    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (!printWindow) {
      setStatus("Please allow pop-ups for this site to print or save as PDF.");
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    trackCalculatorEvent("calculator_result_download", { calculator: calculatorName, detail: "print" });
  }

  async function handleShare(): Promise<void> {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url });
        trackCalculatorEvent("calculator_cta_click", { calculator: calculatorName, detail: "share" });
        setStatus("Shared");
      } catch (error) {
        // The user dismissing the share sheet is not an error.
        if (error instanceof DOMException && error.name === "AbortError") return;
        const ok = await copyLinkFallback();
        if (ok) {
          trackCalculatorEvent("calculator_result_copy", { calculator: calculatorName });
          showCopied("Link copied");
        } else {
          setStatus("Sharing failed — please copy the link instead.");
        }
      }
      return;
    }
    const ok = await copyLinkFallback();
    if (ok) {
      trackCalculatorEvent("calculator_result_copy", { calculator: calculatorName });
      showCopied("Link copied");
    } else {
      setStatus("Sharing is not supported in this browser — please copy the link from the address bar.");
    }
  }

  const buttonClass =
    "rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:border-[var(--ink)] hover:shadow focus-visible:outline-2 focus-visible:outline-[var(--ink)]";

  const primaryButtonClass =
    "rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[var(--ink)]";

  const buttons = (
    <>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButtonClass} onClick={handleDownloadPdf}>
          Download PDF Statement (Free)
        </button>
        <button type="button" className={buttonClass} onClick={handleDownloadPng}>
          Download PNG
        </button>
        <button type="button" className={buttonClass} onClick={handleDownloadJpg}>
          Download JPG
        </button>
        <button type="button" className={buttonClass} onClick={handleDownloadSvg}>
          Download SVG
        </button>
        <button type="button" className={buttonClass} onClick={handleDownloadCsv}>
          Export CSV
        </button>
        <button type="button" className={buttonClass} onClick={handlePrint}>
          Print / Save as PDF
        </button>
        <button type="button" className={buttonClass} onClick={() => void handleShare()}>
          Share
        </button>
        <button type="button" className={buttonClass} onClick={() => void handleCopyLink()}>
          {copied ? "Copied" : "Copy Link"}
        </button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-[var(--muted)]">
        {status}
      </p>
    </>
  );

  if (bare) {
    return <div aria-label={`Export ${title}`}>{buttons}</div>;
  }

  return (
    <section aria-label={`Export ${title}`} className="mt-8 rounded-[14px] border border-[#e6eaf0] bg-white p-6 shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)] md:p-8">
      <h2 className="text-lg font-bold text-[var(--ink)]">Export your result</h2>
      {!hideLines && (
        <dl className="mt-4 divide-y divide-[var(--line)]">
          {lines.map((line) => (
            <div key={line.label} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <dt className="text-sm font-semibold text-[var(--muted)]">{line.label}</dt>
              <dd className="text-base font-bold text-[var(--ink)]">{line.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-5">{buttons}</div>
    </section>
  );
}
