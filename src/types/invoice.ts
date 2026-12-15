export type SignatureMode = 'typed' | 'drawn' | 'uploaded';

export type ThemeId = 'blush' | 'sage' | 'sand' | 'lavender' | 'mono';

export interface InvoiceLineItem {
  id: string;
  title: string;
  details: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  manualTotalEnabled: boolean;
  manualTotal: number;
}

export interface InvoiceData {
  id: string;
  savedAt: string;
  invoiceTitle: string;
  invoiceNumber: string;
  invoiceDate: string;
  recipientLabel: string;
  recipientName: string;
  storeLabel: string;
  storeName: string;
  storeUrl: string;
  storeUrlPlatform: string;
  items: InvoiceLineItem[];
  paymentHeading: string;
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  showBonus: boolean;
  bonusLabel: string;
  bonusValue: string;
  showDiscount: boolean;
  discountAmount: number;
  showTax: boolean;
  taxPercent: number;
  showNotes: boolean;
  notesText: string;
  signerName: string;
  signerRole: string;
  signatureMode: SignatureMode;
  signatureText: string;
  signatureImageData: string;
  footerHeading: string;
  contactPhone: string;
  contactEmail: string;
  themeId: ThemeId;
  showGlow: boolean;
  showSparkles: boolean;
}

export interface InvoiceTheme {
  id: ThemeId;
  name: string;
  swatch: string;
  glowTopLeft: string;
  glowTopRight: string;
  glowBottomLeft: string;
  accentText: string;
  sparklePrimary: string;
  sparkleSecondary: string;
}
