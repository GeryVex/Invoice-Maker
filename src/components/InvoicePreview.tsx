import React from 'react';
import { InvoiceData } from '../types/invoice';
import {
  INVOICE_THEMES,
  calculateInvoiceTotals,
  formatRupiah,
  getLineItemTotal,
} from '../data/defaultInvoice';

interface InvoicePreviewProps {
  data: InvoiceData;
  exportMode?: boolean;
}

function FourPointStar({
  size = 24,
  color = '#1E1E1E',
  className = '',
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 0.5C12.35 7.4 16.6 11.65 23.5 12C16.6 12.35 12.35 16.6 12 23.5C11.65 16.6 7.4 12.35 0.5 12C7.4 11.65 11.65 7.4 12 0.5Z"
        fill={color}
      />
    </svg>
  );
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  data,
  exportMode = false,
}) => {
  const theme = INVOICE_THEMES[data.themeId] ?? INVOICE_THEMES.blush;
  const { subtotal, discount, tax, grandTotal } = calculateInvoiceTotals(data);

  const normalizedUrl =
    data.storeUrl && !/^https?:\/\//i.test(data.storeUrl)
      ? `https://${data.storeUrl}`
      : data.storeUrl;

  const hasContactPhone = data.contactPhone.trim().length > 0;
  const hasContactEmail = data.contactEmail.trim().length > 0;

  return (
    <article
      className={`invoice-sheet relative flex w-[794px] min-h-[1123px] flex-col justify-between overflow-hidden bg-white text-[#1E1E1E] ${
        exportMode
          ? ''
          : 'sm:shadow-[0_24px_70px_-28px_rgba(24,24,27,0.22)] sm:ring-1 sm:ring-black/5'
      }`}
    >
      {/* Decorative soft radial corner glows clipped strictly inside A4 sheet */}
      {data.showGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-28 -left-24 h-[430px] w-[470px]"
            style={{ background: theme.glowTopLeft }}
          />
          <div
            className="absolute -top-20 -right-16 h-[270px] w-[270px]"
            style={{ background: theme.glowTopRight }}
          />
          <div
            className="absolute -bottom-24 -left-20 h-[360px] w-[420px]"
            style={{ background: theme.glowBottomLeft }}
          />
        </div>
      )}

      {/* Subtle corner 4-point sparkle stars matching PDF */}
      {data.showSparkles && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-12 z-10 flex items-center"
        >
          <FourPointStar size={24} color={theme.sparklePrimary} className="mt-5" />
          <FourPointStar size={14} color={theme.sparkleSecondary} className="-ml-1 mt-11 opacity-90" />
          <FourPointStar size={11} color={theme.sparkleSecondary} className="-ml-1 mb-4 opacity-85" />
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex flex-1 flex-col px-[68px] pt-[56px] pb-[34px]">
        {/* Title Header */}
        <header className="mb-[42px] flex items-start">
          <h1 className="font-display-serif text-[78px] leading-[0.9] font-light tracking-[-0.02em] text-[#2B2B2B]">
            {data.invoiceTitle || 'Invoice'}
          </h1>
          {data.showSparkles && (
            <FourPointStar
              size={28}
              color={theme.sparklePrimary}
              className="ml-2 -mt-2 shrink-0"
            />
          )}
        </header>

        {/* Client & Invoice Metadata Split */}
        <section className="mb-[46px] grid grid-cols-[1.35fr_0.72fr] gap-8 text-[15.5px] leading-[1.45] text-[#2A2A2A]">
          <div className="space-y-4">
            <div>
              <p className="font-normal text-[#2A2A2A]">{data.recipientLabel}</p>
              <p className="font-normal text-[#2A2A2A]">{data.recipientName}</p>
            </div>
            {(data.storeLabel || data.storeName || data.storeUrl) && (
              <div className="space-y-0.5">
                {data.storeLabel && <p className="text-[#2A2A2A]">{data.storeLabel}</p>}
                {data.storeName && (
                  <p className="text-[#2A2A2A] underline decoration-[#2A2A2A]/75 underline-offset-[3px]">
                    {data.storeName}
                  </p>
                )}
                {data.storeUrl && (
                  <p className="break-all text-[15px]">
                    <a
                      href={normalizedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1D4ED8] underline decoration-[#1D4ED8]/80 underline-offset-[3px] hover:opacity-80"
                    >
                      {data.storeUrl}
                    </a>
                    {data.storeUrlPlatform && (
                      <span className="ml-1 text-[#2A2A2A] underline decoration-[#2A2A2A]/70 underline-offset-[3px]">
                        ({data.storeUrlPlatform})
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4 pl-2">
            <div>
              <p className="text-[#2A2A2A]">Nomor Invoice:</p>
              <p className="tabular-nums text-[#2A2A2A]">{data.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-[#2A2A2A]">Tanggal invoice:</p>
              <p className="text-[#2A2A2A]">{data.invoiceDate}</p>
            </div>
          </div>
        </section>

        {/* Line Items Table */}
        <section className="flex flex-1 flex-col">
          <div className="w-full border-t-[1.5px] border-[#1E1E1E]">
            <table className="w-full table-fixed border-collapse text-[15px]">
              <thead>
                <tr className="border-b-[1.5px] border-[#1E1E1E] text-[18px] font-normal text-[#1E1E1E]">
                  <th className="w-[56px] py-[16px] text-center font-normal">No</th>
                  <th className="w-[270px] py-[16px] text-center font-normal">Deskripsi</th>
                  <th className="w-[104px] py-[16px] text-center font-normal">Jumlah</th>
                  <th className="w-[116px] py-[12px] text-center leading-[1.2] font-normal">
                    Harga
                    <br />
                    Satuan
                  </th>
                  <th className="w-[112px] py-[16px] text-center font-normal">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-16 text-center text-[14px] text-neutral-400"
                    >
                      Belum ada item jasa. Tambahkan item melalui panel editor.
                    </td>
                  </tr>
                ) : (
                  data.items.map((item, index) => {
                    const rowTotal = getLineItemTotal(item);
                    const detailLines = item.details
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean);

                    return (
                      <tr key={item.id} className="align-top text-[#2A2A2A]">
                        <td className="pt-[22px] pb-[4px] text-center tabular-nums">
                          {index + 1}
                        </td>
                        <td className="pt-[22px] pr-3 pb-[4px] pl-1 text-left">
                          <p className="font-normal text-[#1E1E1E]">{item.title || '-'}</p>
                          {detailLines.map((line, i) => (
                            <p
                              key={i}
                              className="mt-[2px] text-[14.5px] leading-[1.48] text-[#2E2E2E]"
                            >
                              {line}
                            </p>
                          ))}
                        </td>
                        <td className="pt-[22px] pb-[4px] text-center tabular-nums">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="pt-[22px] pb-[4px] text-center tabular-nums">
                          {formatRupiah(item.unitPrice)}
                        </td>
                        <td className="pt-[22px] pb-[4px] text-center tabular-nums">
                          {formatRupiah(rowTotal)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Spacious breathing room matching PDF before bottom horizontal divider */}
          <div className="min-h-[36px] flex-1" />

          {/* Bottom Rule + Payment Info & Total Summary */}
          <div className="border-t-[1.5px] border-[#1E1E1E] pt-[20px]">
            <div className="grid grid-cols-[1.15fr_0.95fr] items-start gap-8">
              {/* Payment Information */}
              <div className="space-y-1.5 text-[15px] leading-[1.45] text-[#2A2A2A]">
                <h2 className="mb-2 text-[15.5px] font-bold tracking-[0.01em] text-[#1E1E1E]">
                  {data.paymentHeading}
                </h2>
                {data.bankAccountName && (
                  <p>Atas Nama : {data.bankAccountName}</p>
                )}
                {data.bankName && <p>{data.bankName}</p>}
                {data.bankAccountNumber && (
                  <p className="tabular-nums">No. Rekening : {data.bankAccountNumber}</p>
                )}
              </div>

              {/* Totals Block */}
              <div className="space-y-2 text-[#1E1E1E]">
                {(data.showDiscount || data.showTax) && (
                  <div className="mb-2 space-y-1 border-b border-neutral-200 pb-2 text-[14px] text-[#3A3A3A]">
                    <div className="flex items-center justify-between gap-4">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                    </div>
                    {data.showDiscount && discount > 0 && (
                      <div className="flex items-center justify-between gap-4">
                        <span>Diskon</span>
                        <span className="tabular-nums">- {formatRupiah(discount)}</span>
                      </div>
                    )}
                    {data.showTax && data.taxPercent > 0 && (
                      <div className="flex items-center justify-between gap-4">
                        <span>PPN ({data.taxPercent}%)</span>
                        <span className="tabular-nums">{formatRupiah(tax)}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[20px] font-bold tracking-[0.01em]">TOTAL:</span>
                  <span className="text-[23px] font-bold tabular-nums tracking-[-0.01em]">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>

                {data.showBonus && data.bonusValue.trim() && (
                  <div className="flex items-baseline justify-between gap-4 text-[14.5px] font-bold">
                    <span>{data.bonusLabel}</span>
                    <span>{data.bonusValue}</span>
                  </div>
                )}
              </div>
            </div>

            {data.showNotes && data.notesText.trim() && (
              <p className="mt-6 text-[13px] leading-relaxed text-neutral-600">
                Catatan: {data.notesText}
              </p>
            )}
          </div>

          {/* Signature Block */}
          <div className="mt-[32px] flex flex-col items-center text-center">
            <p className="text-[15.5px] font-bold text-[#1E1E1E]">{data.signerName}</p>
            <p className="mt-0.5 text-[14.5px] text-[#2E2E2E]">{data.signerRole}</p>

            <div className="mt-1.5 flex h-[68px] w-[220px] items-center justify-center">
              {data.signatureMode === 'typed' ? (
                <span className="font-signature-script select-none text-[48px] leading-none text-[#2B2B2B]">
                  {data.signatureText || data.signerName}
                </span>
              ) : data.signatureImageData ? (
                <img
                  src={data.signatureImageData}
                  alt={`Tanda tangan ${data.signerName}`}
                  referrerPolicy="no-referrer"
                  className="max-h-[64px] max-w-[200px] object-contain"
                />
              ) : (
                <span className="text-[12px] text-neutral-400">
                  Belum ada tanda tangan
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Footer Thank You & Contact */}
        <footer className="mt-[18px] text-center">
          <p className="font-display-serif text-[66px] leading-[1.02] font-light tracking-[-0.01em] text-[#2B2B2B]">
            {data.footerHeading || 'Thank You'}
          </p>
          {(hasContactPhone || hasContactEmail) && (
            <p className="mt-1.5 text-[14px] text-[#2E2E2E]">
              Contact Person :{' '}
              {[data.contactPhone.trim(), data.contactEmail.trim()]
                .filter(Boolean)
                .join('/')}
            </p>
          )}
        </footer>
      </div>
    </article>
  );
};
