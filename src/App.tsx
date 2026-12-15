import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FolderOpen,
  Loader2,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  FilePlus2,
  X,
} from 'lucide-react';
import { domToPng } from 'modern-screenshot';
import { jsPDF } from 'jspdf';
import { InvoiceData } from './types/invoice';
import {
  DEFAULT_INVOICE,
  buildWhatsAppSummary,
  calculateInvoiceTotals,
  formatRupiah,
} from './data/defaultInvoice';
import { EditorTab, InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';

const STORAGE_ACTIVE_KEY = 'invoice-studio:active:v1';
const STORAGE_DRAFTS_KEY = 'invoice-studio:drafts:v1';

const A4_WIDTH_PX = 794;

function loadInitialInvoice(): InvoiceData {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return DEFAULT_INVOICE;
    const parsed = JSON.parse(raw) as Partial<InvoiceData>;
    return { ...DEFAULT_INVOICE, ...parsed };
  } catch {
    return DEFAULT_INVOICE;
  }
}

function loadDrafts(): InvoiceData[] {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFTS_KEY);
    if (!raw) return [DEFAULT_INVOICE];
    const parsed = JSON.parse(raw) as InvoiceData[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEFAULT_INVOICE];
  } catch {
    return [DEFAULT_INVOICE];
  }
}

export function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(loadInitialInvoice);
  const [drafts, setDrafts] = useState<InvoiceData[]>(loadDrafts);
  const [mobileLayout, setMobileLayout] = useState<'split' | 'preview'>('split');
  const [isMobileTyping, setIsMobileTyping] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);
  const [zoomMode, setZoomMode] = useState<'fit' | 0.75 | 1>('fit');
  const [fitScale, setFitScale] = useState(0.78);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const previewViewportRef = useRef<HTMLDivElement | null>(null);
  const exportSheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(invoice));
    } catch {
      // ignore storage quota errors
    }
  }, [invoice]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // ignore storage quota errors
    }
  }, [drafts]);

  useEffect(() => {
    const el = previewViewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const horizontalPad = window.innerWidth < 640 ? 0 : 48;
      const available = el.clientWidth - horizontalPad;
      if (available <= 0) return;
      const next = Math.min(1, Math.max(0.32, available / A4_WIDTH_PX));
      setFitScale(next);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [mobileLayout]);

  const handleEditorTabChange = (tab: EditorTab) => {
    const el = previewViewportRef.current;
    if (!el || window.innerWidth >= 1024) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    if (maxScroll <= 0) return;

    const ratioMap: Record<EditorTab, number> = {
      info: 0,
      items: 0.35,
      payment: 0.68,
      signature: 0.9,
      style: 0,
    };

    el.scrollTo({
      top: Math.round(maxScroll * ratioMap[tab]),
      behavior: 'smooth',
    });
  };

  const showToastMessage = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const activeScale = zoomMode === 'fit' ? fitScale : zoomMode;

  const totals = useMemo(() => calculateInvoiceTotals(invoice), [invoice]);

  const handlePrintPdf = () => {
    const originalTitle = document.title;
    const safeNumber = (invoice.invoiceNumber || 'Invoice').replace(/[/\\?%*:|"<>]/g, '-');
    document.title = `Invoice_${safeNumber}`;
    window.print();
    window.setTimeout(() => {
      document.title = originalTitle;
    }, 500);
  };

  const handleDownloadPdf = async () => {
    const target = exportSheetRef.current?.firstElementChild as HTMLElement | null;
    if (!target || isExportingPdf) return;

    setIsExportingPdf(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const contentWidth = target.offsetWidth || A4_WIDTH_PX;
      const contentHeight = Math.max(1123, target.offsetHeight);

      const dataUrl = await domToPng(target, {
        scale: 2.2,
        width: contentWidth,
        height: contentHeight,
        backgroundColor: '#ffffff',
        fetch: {
          requestInit: {
            mode: 'cors',
          },
        },
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageWidthMm = 210;
      const pageHeightMm = 297;
      const renderedHeightMm = (contentHeight / contentWidth) * pageWidthMm;

      if (renderedHeightMm <= pageHeightMm + 3) {
        pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
      } else {
        const fitScale = pageHeightMm / renderedHeightMm;
        const drawWidthMm = pageWidthMm * fitScale;
        const offsetX = (pageWidthMm - drawWidthMm) / 2;
        pdf.addImage(dataUrl, 'PNG', offsetX, 0, drawWidthMm, pageHeightMm, undefined, 'FAST');
      }

      const safeNumber = (invoice.invoiceNumber || 'Invoice').replace(/[/\\?%*:|"<>]/g, '-');
      pdf.save(`Invoice_${safeNumber}.pdf`);
      showToastMessage('File PDF A4 berhasil diunduh');
    } catch {
      showToastMessage('Membuka dialog cetak PDF...');
      handlePrintPdf();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    const summary = buildWhatsAppSummary(invoice);
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedWa(true);
      showToastMessage('Ringkasan invoice disalin untuk WhatsApp');
      window.setTimeout(() => setCopiedWa(false), 1800);
    } catch {
      showToastMessage('Gagal menyalin otomatis. Coba ulangi.');
    }
  };

  const handleSaveDraft = () => {
    const stamped: InvoiceData = {
      ...invoice,
      savedAt: new Date().toISOString(),
    };
    setDrafts((prev) => {
      const idx = prev.findIndex((d) => d.id === stamped.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = stamped;
        return next;
      }
      return [stamped, ...prev];
    });
    showToastMessage('Draft invoice berhasil disimpan');
  };

  const handleCreateNewDraft = () => {
    const now = Date.now();
    const nextInvoice: InvoiceData = {
      ...DEFAULT_INVOICE,
      id: `inv-${now}`,
      savedAt: new Date().toISOString(),
      invoiceNumber: `INV/${new Date().getFullYear()}/${String(drafts.length + 1).padStart(3, '0')}`,
      recipientName: 'Yth. Bapak/Ibu Nama Klien',
      storeName: 'Nama_Toko',
      storeUrl: '',
      items: [
        {
          id: `item-${now}`,
          title: 'Sesi Live Hosting TIKTOK',
          details: 'JAM 12.00 - 14.00\nJadwal Tanggal : ',
          quantity: 1,
          unit: 'Hari',
          unitPrice: 100000,
          manualTotalEnabled: false,
          manualTotal: 100000,
        },
      ],
    };
    setInvoice(nextInvoice);
    setDrafts((prev) => [nextInvoice, ...prev]);
    setShowDrafts(false);
    setMobileLayout('split');
    showToastMessage('Draft baru dibuat');
  };

  const handleResetDefault = () => {
    const fresh: InvoiceData = {
      ...DEFAULT_INVOICE,
      savedAt: new Date().toISOString(),
    };
    setInvoice(fresh);
    showToastMessage('Invoice dikembalikan ke data awal PDF');
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      return remaining.length > 0 ? remaining : [DEFAULT_INVOICE];
    });
    showToastMessage('Draft dihapus');
  };

  const scaledHeight = Math.round(1123 * activeScale);

  return (
    <>
      <div className="no-print flex h-[100dvh] flex-col overflow-hidden bg-[#F4F3F1] text-neutral-900">
        {/* Top Bar — compact on mobile, full 3-zone on desktop */}
        <header className="z-30 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur-sm lg:h-16 lg:gap-8 lg:px-7">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMobileLayout('split');
            }}
            className="font-display-serif text-[22px] leading-none font-semibold tracking-[-0.01em] text-neutral-900 whitespace-nowrap shrink-0 lg:text-[26px]"
          >
            Invoice Studio
          </a>

          {/* Zone 2: Desktop navigation links */}
          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-neutral-600 lg:flex">
            <button
              type="button"
              onClick={() => setShowDrafts(true)}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-4 w-4" />
              Draft ({drafts.length})
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              <Save className="h-4 w-4" />
              Simpan
            </button>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              {copiedWa ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              Salin WA
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" />
              Cetak
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 whitespace-nowrap shrink-0 lg:min-h-0 lg:gap-2 lg:px-4 lg:py-2 lg:text-[13px]"
          >
            {isExportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin lg:h-4 lg:w-4" />
            ) : (
              <Download className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            )}
            <span>{isExportingPdf ? 'Memproses...' : 'Unduh PDF'}</span>
          </button>
        </header>

        {/* Main Split Workspace — Mobile: Live Preview (top) + Editor (bottom) on ONE page; Desktop: Editor (left) + Preview (right) */}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Live A4 Preview Area (top on mobile, right on desktop) */}
          <section
            className={`flex min-h-0 flex-col overflow-hidden border-b border-neutral-200 lg:order-2 lg:h-full lg:flex-1 lg:border-b-0 ${
              mobileLayout === 'preview'
                ? 'flex-1'
                : isMobileTyping
                  ? 'h-[28dvh] min-h-[145px] max-h-[220px] shrink-0 lg:max-h-none'
                  : 'h-[35dvh] min-h-[180px] max-h-[295px] shrink-0 lg:max-h-none'
            }`}
          >
            {/* Preview Sub-toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 bg-[#FAF9F7] px-3 py-1.5 sm:gap-3 sm:px-5 sm:py-2.5">
              <div className="flex items-center gap-2 text-[12px] sm:text-[12.5px] text-neutral-600">
                <span className="tabular-nums font-semibold text-neutral-900">
                  {formatRupiah(totals.grandTotal)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="max-w-[110px] truncate sm:max-w-[240px]">
                  {invoice.invoiceNumber}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Zoom Segmented Control */}
                <div className="flex items-center gap-0.5 rounded-lg bg-neutral-200/70 p-0.5 text-[11.5px] sm:text-[12px]">
                  <button
                    type="button"
                    onClick={() => setZoomMode('fit')}
                    className={`rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 sm:px-2.5 ${
                      zoomMode === 'fit'
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    Pas
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomMode(0.75)}
                    className={`rounded-md px-2 py-1 font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 sm:px-2.5 ${
                      zoomMode === 0.75
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    75%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomMode(1)}
                    className={`rounded-md px-2 py-1 font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 sm:px-2.5 ${
                      zoomMode === 1
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    100%
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetDefault}
                  title="Kembalikan ke data awal PDF"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[12px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0 sm:px-2.5 sm:py-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                {/* Mobile Split / Full Toggle */}
                <button
                  type="button"
                  onClick={() =>
                    setMobileLayout((prev) => (prev === 'split' ? 'preview' : 'split'))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[11.5px] font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0 lg:hidden"
                >
                  {mobileLayout === 'split' ? (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Penuh</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" />
                      <span>Split</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Centered A4 Desk Canvas */}
            <div
              ref={previewViewportRef}
              className={`flex-1 bg-white px-0 pt-0 pb-3 sm:bg-transparent sm:px-6 sm:py-8 ${
                zoomMode === 'fit' ? 'overflow-x-hidden overflow-y-auto' : 'overflow-auto'
              }`}
            >
              <div className="flex w-full justify-center">
                <div
                  style={{
                    width: `${Math.ceil(A4_WIDTH_PX * activeScale)}px`,
                    height: `${scaledHeight}px`,
                  }}
                  className="relative shrink-0 overflow-hidden sm:overflow-visible"
                >
                  <div
                    style={{
                      transform: `scale(${activeScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <InvoicePreview data={invoice} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-[12px] text-neutral-500 sm:mt-5">
                <span>Format A4 (210 × 297 mm)</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf}
                  className="inline-flex items-center gap-1 font-medium text-neutral-800 underline underline-offset-2 hover:text-black disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh PDF 1 Halaman
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1 font-medium text-neutral-700 underline underline-offset-2 hover:text-black"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak Browser
                </button>
              </div>
            </div>
          </section>

          {/* Live Editor Panel (bottom on mobile in Split mode, left on desktop) */}
          <aside
            onFocusCapture={(e) => {
              const tag = (e.target as HTMLElement).tagName;
              if (tag === 'INPUT' || tag === 'TEXTAREA') {
                setIsMobileTyping(true);
              }
            }}
            onBlurCapture={() => {
              window.setTimeout(() => {
                const activeTag = document.activeElement?.tagName;
                if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
                  setIsMobileTyping(false);
                }
              }, 120);
            }}
            className={`min-h-0 w-full shrink-0 overflow-hidden bg-white lg:order-1 lg:block lg:h-full lg:w-[400px] lg:border-r lg:border-neutral-200 xl:w-[420px] ${
              mobileLayout === 'split' ? 'flex flex-1 flex-col' : 'hidden'
            }`}
          >
            <InvoiceEditor
              data={invoice}
              onChange={setInvoice}
              onTabChange={handleEditorTabChange}
            />
          </aside>
        </main>

        {/* Mobile Bottom Thumb-Zone Bar (hidden while soft keyboard is open so typing stays spacious) */}
        <nav
          aria-label="Navigasi ponsel"
          className={`shrink-0 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden ${
            isMobileTyping ? 'hidden' : 'block'
          }`}
        >
          <div className="grid h-12 grid-cols-4 items-center">
            <button
              type="button"
              onClick={() =>
                setMobileLayout((prev) => (prev === 'split' ? 'preview' : 'split'))
              }
              className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-900 transition-colors whitespace-nowrap shrink-0"
            >
              {mobileLayout === 'split' ? (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span>Full PDF</span>
                </>
              ) : (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span>Edit + PDF</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              <Save className="h-4 w-4" />
              <span>Simpan</span>
            </button>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              {copiedWa ? (
                <Check className="h-4 w-4 text-neutral-900" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>Salin WA</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDrafts(true)}
              className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-4 w-4" />
              <span>Draft ({drafts.length})</span>
            </button>
          </div>
        </nav>

      {/* Drafts Bottom Sheet (mobile) / Modal (desktop) */}
      {showDrafts && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setShowDrafts(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-black/5 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-neutral-300 sm:hidden" />
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5 sm:px-6 sm:py-4">
              <div>
                <h2 className="text-[16px] font-semibold text-neutral-900">
                  Daftar Draft Invoice
                </h2>
                <p className="text-[12.5px] text-neutral-500">
                  Tersimpan otomatis di perangkat Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDrafts(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-5 py-2 sm:px-6">
              {drafts.map((draft) => {
                const draftTotal = calculateInvoiceTotals(draft).grandTotal;
                const isActive = draft.id === invoice.id;
                return (
                  <div
                    key={draft.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setInvoice(draft);
                        setShowDrafts(false);
                        showToastMessage(`Membuka draft ${draft.invoiceNumber}`);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-[14px] font-semibold text-neutral-900">
                        {draft.recipientName || 'Tanpa Nama Klien'}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-neutral-500 tabular-nums">
                        <span>{draft.invoiceNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRupiah(draftTotal)}</span>
                        {isActive && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-neutral-800">Aktif</span>
                          </>
                        )}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(draft.id)}
                      title="Hapus draft"
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-3.5">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-[13px] font-medium text-neutral-800 hover:bg-neutral-50 whitespace-nowrap shrink-0"
              >
                <Save className="h-4 w-4" />
                Simpan Saat Ini
              </button>
              <button
                type="button"
                onClick={handleCreateNewDraft}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="h-4 w-4" />
                Invoice Baru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed right-4 bottom-16 left-4 z-50 rounded-lg bg-neutral-900 px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-lg sm:right-6 sm:left-auto sm:text-left lg:bottom-6"
        >
          {toast}
        </div>
      )}

      {/* Off-screen unscaled A4 node for crisp 1:1 mobile & desktop PDF generation */}
      <div
        ref={exportSheetRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 -left-[10000px] w-[794px]"
      >
        <InvoicePreview data={invoice} exportMode />
      </div>
    </div>

    {/* Dedicated 1-page unscaled print-only node for native browser print */}
    <div className="print-only-sheet">
      <InvoicePreview data={invoice} exportMode />
    </div>
  </>
  );
}

export default App;
