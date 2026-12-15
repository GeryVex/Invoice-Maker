import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  FilePenLine,
  FilePlus2,
  FolderOpen,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { InvoiceData } from './types/invoice';
import {
  DEFAULT_INVOICE,
  buildWhatsAppSummary,
  calculateInvoiceTotals,
  formatRupiah,
} from './data/defaultInvoice';
import { InvoiceEditor } from './components/InvoiceEditor';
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
  const [mobileView, setMobileView] = useState<'preview' | 'editor'>('preview');
  const [showDrafts, setShowDrafts] = useState(false);
  const [zoomMode, setZoomMode] = useState<'fit' | 0.75 | 1>('fit');
  const [fitScale, setFitScale] = useState(0.78);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  const previewViewportRef = useRef<HTMLDivElement | null>(null);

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
      const horizontalPad = window.innerWidth < 640 ? 24 : 48;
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
  }, [mobileView]);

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
    setMobileView('editor');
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
    <div className="print-root flex min-h-screen flex-col bg-[#F4F3F1] text-neutral-900">
      {/* Top Bar — compact on mobile, full 3-zone on desktop */}
      <header className="no-print sticky top-0 z-30 flex h-12 items-center justify-between gap-4 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur-sm lg:h-16 lg:gap-8 lg:px-7">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileView('preview');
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
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={handlePrintPdf}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 lg:min-h-0 lg:gap-2 lg:px-4 lg:py-2 lg:text-[13px]"
        >
          <Printer className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          <span>Cetak / PDF</span>
        </button>
      </header>

      {/* Main Split Workspace */}
      <main className="print-root flex flex-1 flex-col lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
        {/* Left Editor Panel */}
        <aside
          className={`no-print w-full shrink-0 border-r border-neutral-200 bg-white lg:block lg:h-full lg:w-[400px] xl:w-[420px] ${
            mobileView === 'editor' ? 'block flex-1' : 'hidden'
          }`}
        >
          <InvoiceEditor data={invoice} onChange={setInvoice} />
        </aside>

        {/* Right Live A4 Preview Area */}
        <section
          className={`print-root flex flex-1 flex-col lg:h-full lg:overflow-hidden ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Preview Sub-toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 bg-[#FAF9F7] px-3 py-2 sm:gap-3 sm:px-5 sm:py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] text-neutral-600">
              <span className="tabular-nums font-semibold text-neutral-900">
                {formatRupiah(totals.grandTotal)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="max-w-[140px] truncate sm:max-w-[260px]">
                {invoice.invoiceNumber}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Zoom Segmented Control */}
              <div className="flex items-center gap-0.5 rounded-lg bg-neutral-200/70 p-0.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setZoomMode('fit')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                  className={`rounded-md px-2.5 py-1 font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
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
                  className={`rounded-md px-2.5 py-1 font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Centered A4 Desk Canvas */}
          <div
            ref={previewViewportRef}
            className="print-root flex-1 overflow-auto px-3 pt-4 pb-20 sm:px-6 sm:pt-8 lg:pb-8"
          >
            <div className="print-canvas-wrapper flex w-full justify-center">
              <div
                style={{
                  width: `${Math.round(A4_WIDTH_PX * activeScale)}px`,
                  height: `${scaledHeight}px`,
                }}
                className="print-canvas-wrapper relative shrink-0"
              >
                <div
                  style={{
                    transform: `scale(${activeScale})`,
                    transformOrigin: 'top left',
                  }}
                  className="print-canvas-wrapper"
                >
                  <InvoicePreview data={invoice} />
                </div>
              </div>
            </div>

            <div className="no-print mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-[12px] text-neutral-500">
              <span>Format A4 (210 × 297 mm)</span>
              <span aria-hidden="true">·</span>
              <span>Aktifkan &ldquo;Background graphics&rdquo; saat menyimpan PDF</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1 font-medium text-neutral-800 underline underline-offset-2 hover:text-black"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh PDF
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Navigasi ponsel"
        className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="grid h-13 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mobileView === 'editor' ? 'text-neutral-900' : 'text-neutral-500'
            }`}
          >
            <FilePenLine className="h-4.5 w-4.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mobileView === 'preview' ? 'text-neutral-900' : 'text-neutral-500'
            }`}
          >
            <Eye className="h-4.5 w-4.5" />
            <span>Pratinjau</span>
          </button>
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
          >
            {copiedWa ? <Check className="h-4.5 w-4.5 text-neutral-900" /> : <Copy className="h-4.5 w-4.5" />}
            <span>Salin WA</span>
          </button>
          <button
            type="button"
            onClick={() => setShowDrafts(true)}
            className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
          >
            <FolderOpen className="h-4.5 w-4.5" />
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
    </div>
  );
}

export default App;
