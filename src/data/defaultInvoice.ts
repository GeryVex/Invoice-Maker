import { InvoiceData, InvoiceLineItem, InvoiceTheme, ThemeId } from '../types/invoice';

export const INVOICE_THEMES: Record<ThemeId, InvoiceTheme> = {
  blush: {
    id: 'blush',
    name: 'Blush Pink',
    swatch: '#F79FB0',
    glowTopLeft: 'radial-gradient(circle at 22% 28%, rgba(255, 138, 158, 0.72) 0%, rgba(255, 182, 195, 0.42) 38%, rgba(255, 224, 230, 0.14) 64%, rgba(255, 255, 255, 0) 78%)',
    glowTopRight: 'radial-gradient(circle at 82% 22%, rgba(255, 148, 166, 0.62) 0%, rgba(255, 196, 206, 0.28) 42%, rgba(255, 255, 255, 0) 74%)',
    glowBottomLeft: 'radial-gradient(circle at 26% 74%, rgba(255, 154, 172, 0.62) 0%, rgba(255, 200, 210, 0.34) 40%, rgba(255, 255, 255, 0) 72%)',
    accentText: '#E1657C',
    sparklePrimary: '#1E1E1E',
    sparkleSecondary: '#FFFFFF',
  },
  sage: {
    id: 'sage',
    name: 'Sage Mist',
    swatch: '#9EC5AB',
    glowTopLeft: 'radial-gradient(circle at 22% 28%, rgba(132, 184, 150, 0.62) 0%, rgba(178, 214, 190, 0.36) 38%, rgba(226, 240, 231, 0.12) 64%, rgba(255, 255, 255, 0) 78%)',
    glowTopRight: 'radial-gradient(circle at 82% 22%, rgba(145, 194, 162, 0.52) 0%, rgba(198, 226, 208, 0.26) 42%, rgba(255, 255, 255, 0) 74%)',
    glowBottomLeft: 'radial-gradient(circle at 26% 74%, rgba(140, 190, 158, 0.52) 0%, rgba(195, 224, 205, 0.3) 40%, rgba(255, 255, 255, 0) 72%)',
    accentText: '#3E7A56',
    sparklePrimary: '#1E2923',
    sparkleSecondary: '#FFFFFF',
  },
  sand: {
    id: 'sand',
    name: 'Warm Sand',
    swatch: '#DFC19B',
    glowTopLeft: 'radial-gradient(circle at 22% 28%, rgba(224, 184, 134, 0.64) 0%, rgba(238, 212, 178, 0.38) 38%, rgba(248, 238, 224, 0.14) 64%, rgba(255, 255, 255, 0) 78%)',
    glowTopRight: 'radial-gradient(circle at 82% 22%, rgba(226, 188, 140, 0.52) 0%, rgba(242, 220, 190, 0.26) 42%, rgba(255, 255, 255, 0) 74%)',
    glowBottomLeft: 'radial-gradient(circle at 26% 74%, rgba(226, 188, 140, 0.52) 0%, rgba(242, 220, 190, 0.3) 40%, rgba(255, 255, 255, 0) 72%)',
    accentText: '#9B6F3A',
    sparklePrimary: '#24201C',
    sparkleSecondary: '#FFFFFF',
  },
  lavender: {
    id: 'lavender',
    name: 'Soft Lavender',
    swatch: '#C5B3E6',
    glowTopLeft: 'radial-gradient(circle at 22% 28%, rgba(176, 152, 224, 0.62) 0%, rgba(210, 196, 240, 0.36) 38%, rgba(238, 232, 250, 0.14) 64%, rgba(255, 255, 255, 0) 78%)',
    glowTopRight: 'radial-gradient(circle at 82% 22%, rgba(182, 160, 228, 0.52) 0%, rgba(216, 204, 242, 0.26) 42%, rgba(255, 255, 255, 0) 74%)',
    glowBottomLeft: 'radial-gradient(circle at 26% 74%, rgba(182, 160, 228, 0.52) 0%, rgba(216, 204, 242, 0.3) 40%, rgba(255, 255, 255, 0) 72%)',
    accentText: '#6B52A3',
    sparklePrimary: '#201C28',
    sparkleSecondary: '#FFFFFF',
  },
  mono: {
    id: 'mono',
    name: 'Minimal Mono',
    swatch: '#D4D4D4',
    glowTopLeft: 'radial-gradient(circle at 22% 28%, rgba(208, 208, 208, 0.48) 0%, rgba(232, 232, 232, 0.24) 40%, rgba(255, 255, 255, 0) 76%)',
    glowTopRight: 'radial-gradient(circle at 82% 22%, rgba(212, 212, 212, 0.38) 0%, rgba(238, 238, 238, 0.18) 42%, rgba(255, 255, 255, 0) 74%)',
    glowBottomLeft: 'radial-gradient(circle at 26% 74%, rgba(212, 212, 212, 0.38) 0%, rgba(238, 238, 238, 0.18) 40%, rgba(255, 255, 255, 0) 72%)',
    accentText: '#404040',
    sparklePrimary: '#1A1A1A',
    sparkleSecondary: '#FFFFFF',
  },
};

export const DEFAULT_INVOICE: InvoiceData = {
  id: 'inv-mixmix-015',
  savedAt: new Date().toISOString(),
  invoiceTitle: 'Invoice',
  invoiceNumber: '0512/2026/015/TIK',
  invoiceDate: '05 Desember 2026',
  recipientLabel: 'Kepada :',
  recipientName: 'Yth. Bapak/Ibu PT Maju Terus Mixmix',
  storeLabel: 'Toko Client',
  storeName: 'Mixmix_idn',
  storeUrl: 'https://vt.tiktok.com/ZSfbXRbk8/?page=Mall',
  storeUrlPlatform: 'Tiktok',
  items: [
    {
      id: 'item-1',
      title: 'Sesi Live Hosting TIKTOK',
      details: 'JAM 12.00 - 14.00\nJadwal Tanggal : 04 Desember 2026 - 31 Desember 2026',
      quantity: 25,
      unit: 'Hari',
      unitPrice: 100000,
      manualTotalEnabled: false,
      manualTotal: 2500000,
    },
    {
      id: 'item-2',
      title: 'Tiktok Affiliate',
      details: 'Jadwal Tanggal: 01 November 2026-30 November 2026',
      quantity: 30,
      unit: 'Hari',
      unitPrice: 83333,
      manualTotalEnabled: true,
      manualTotal: 2500000,
    },
  ],
  paymentHeading: 'INFORMASI PEMBAYARAN',
  bankAccountName: 'Septiani',
  bankName: 'Bank Transfer BCA',
  bankAccountNumber: '8670711901',
  showBonus: true,
  bonusLabel: 'Bonus Live :',
  bonusValue: '+1 Sesi',
  showDiscount: false,
  discountAmount: 0,
  showTax: false,
  taxPercent: 0,
  showNotes: false,
  notesText: 'Mohon konfirmasi bukti transfer melalui WhatsApp setelah pembayaran dilakukan.',
  signerName: 'Septiani',
  signerRole: 'Host Live',
  signatureMode: 'typed',
  signatureText: 'Septiani',
  signatureImageData: '',
  footerHeading: 'Thank You',
  contactPhone: '089636577213',
  contactEmail: 'septiani1874@gmail.com',
  themeId: 'blush',
  showGlow: true,
  showSparkles: true,
};

export function getLineItemTotal(item: InvoiceLineItem): number {
  if (item.manualTotalEnabled) {
    return Number.isFinite(item.manualTotal) ? item.manualTotal : 0;
  }
  const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
  const price = Number.isFinite(item.unitPrice) ? item.unitPrice : 0;
  return qty * price;
}

export function calculateInvoiceTotals(data: InvoiceData) {
  const subtotal = data.items.reduce((sum, item) => sum + getLineItemTotal(item), 0);
  const discount = data.showDiscount ? Math.max(0, Number(data.discountAmount) || 0) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = data.showTax ? Math.round((taxable * Math.max(0, Number(data.taxPercent) || 0)) / 100) : 0;
  const grandTotal = taxable + tax;
  return { subtotal, discount, tax, grandTotal };
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return 'Rp ' + safe.toLocaleString('id-ID');
}

export function buildWhatsAppSummary(data: InvoiceData): string {
  const { grandTotal } = calculateInvoiceTotals(data);
  const itemLines = data.items
    .map((item, idx) => {
      const total = getLineItemTotal(item);
      return `${idx + 1}. ${item.title} (${item.quantity} ${item.unit}) — ${formatRupiah(total)}`;
    })
    .join('\n');

  const lines = [
    `*${data.invoiceTitle.toUpperCase()} — ${data.invoiceNumber}*`,
    `Tanggal: ${data.invoiceDate}`,
    `Kepada: ${data.recipientName}`,
    data.storeName ? `Toko: ${data.storeName}` : '',
    '',
    '*Rincian Jasa:*',
    itemLines,
    '',
    `*TOTAL: ${formatRupiah(grandTotal)}*`,
    data.showBonus && data.bonusValue ? `${data.bonusLabel} ${data.bonusValue}` : '',
    '',
    `*${data.paymentHeading}*`,
    `Atas Nama : ${data.bankAccountName}`,
    data.bankName,
    `No. Rekening : ${data.bankAccountNumber}`,
    '',
    `Terima kasih — ${data.signerName} (${data.signerRole})`,
  ];

  return lines.filter((line, i, arr) => !(line === '' && arr[i - 1] === '')).join('\n').trim();
}
