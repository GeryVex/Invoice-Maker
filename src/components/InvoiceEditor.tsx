import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { InvoiceData, InvoiceLineItem, SignatureMode, ThemeId } from '../types/invoice';
import { INVOICE_THEMES, formatRupiah, getLineItemTotal } from '../data/defaultInvoice';
import { SignaturePad } from './SignaturePad';

export type EditorTab = 'info' | 'items' | 'payment' | 'signature' | 'style';

interface InvoiceEditorProps {
  data: InvoiceData;
  onChange: (next: InvoiceData) => void;
  onTabChange?: (tab: EditorTab) => void;
}

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'info', label: 'Info' },
  { id: 'items', label: 'Item' },
  { id: 'payment', label: 'Bayar' },
  { id: 'signature', label: 'TTD' },
  { id: 'style', label: 'Tema' },
];

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 lg:py-2 text-[16px] lg:text-[13.5px] text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/10';

const labelClass = 'mb-1.5 block text-[12.5px] lg:text-[12px] font-medium text-neutral-600';

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({
  data,
  onChange,
  onTabChange,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('info');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleTabSelect = (tab: EditorTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const updateField = <K extends keyof InvoiceData>(field: K, value: InvoiceData[K]) => {
    onChange({ ...data, [field]: value });
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    updateField(
      'items',
      data.items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    const newItem: InvoiceLineItem = {
      id: `item-${Date.now()}`,
      title: 'Sesi Live Hosting',
      details: 'JAM 19.00 - 21.00\nJadwal Tanggal : ',
      quantity: 1,
      unit: 'Sesi',
      unitPrice: 100000,
      manualTotalEnabled: false,
      manualTotal: 100000,
    };
    updateField('items', [...data.items, newItem]);
  };

  const duplicateItem = (item: InvoiceLineItem) => {
    const copy: InvoiceLineItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const index = data.items.findIndex((x) => x.id === item.id);
    const next = [...data.items];
    next.splice(index + 1, 0, copy);
    updateField('items', next);
  };

  const removeItem = (id: string) => {
    updateField(
      'items',
      data.items.filter((item) => item.id !== id)
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= data.items.length) return;
    const next = [...data.items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateField('items', next);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          ...data,
          signatureMode: 'uploaded',
          signatureImageData: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSignatureModeChange = (mode: SignatureMode) => {
    updateField('signatureMode', mode);
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Segmented Tabs */}
      <div className="border-b border-neutral-200 px-3 py-2 sm:px-4 lg:py-3">
        <div
          role="tablist"
          aria-label="Bagian editor invoice"
          className="grid grid-cols-5 gap-1 rounded-lg bg-neutral-100 p-1"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleTabSelect(tab.id)}
                className={`min-h-[36px] lg:min-h-0 rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6 sm:px-5 lg:py-5">
        {activeTab === 'info' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="invoiceNumber" className={labelClass}>
                  Nomor Invoice
                </label>
                <input
                  id="invoiceNumber"
                  type="text"
                  value={data.invoiceNumber}
                  onChange={(e) => updateField('invoiceNumber', e.target.value)}
                  className={`${inputClass} tabular-nums`}
                  placeholder="0512/2026/015/TIK"
                />
              </div>
              <div>
                <label htmlFor="invoiceDate" className={labelClass}>
                  Tanggal Invoice
                </label>
                <input
                  id="invoiceDate"
                  type="text"
                  value={data.invoiceDate}
                  onChange={(e) => updateField('invoiceDate', e.target.value)}
                  className={inputClass}
                  placeholder="05 Desember 2026"
                />
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <p className="mb-3 text-[12.5px] font-semibold text-neutral-900">
                Informasi Klien
              </p>
              <div className="space-y-3">
                <div>
                  <label htmlFor="recipientLabel" className={labelClass}>
                    Label Penerima
                  </label>
                  <input
                    id="recipientLabel"
                    type="text"
                    value={data.recipientLabel}
                    onChange={(e) => updateField('recipientLabel', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="recipientName" className={labelClass}>
                    Nama Penerima / Perusahaan
                  </label>
                  <input
                    id="recipientName"
                    type="text"
                    value={data.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value)}
                    className={inputClass}
                    placeholder="Yth. Bapak/Ibu PT Maju Terus Mixmix"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <p className="mb-3 text-[12.5px] font-semibold text-neutral-900">
                Toko & Tautan
              </p>
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="storeLabel" className={labelClass}>
                      Label Toko
                    </label>
                    <input
                      id="storeLabel"
                      type="text"
                      value={data.storeLabel}
                      onChange={(e) => updateField('storeLabel', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="storeName" className={labelClass}>
                      Nama Toko
                    </label>
                    <input
                      id="storeName"
                      type="text"
                      value={data.storeName}
                      onChange={(e) => updateField('storeName', e.target.value)}
                      className={inputClass}
                      placeholder="Mixmix_idn"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="storeUrl" className={labelClass}>
                    URL Toko
                  </label>
                  <input
                    id="storeUrl"
                    type="text"
                    value={data.storeUrl}
                    onChange={(e) => updateField('storeUrl', e.target.value)}
                    className={inputClass}
                    placeholder="https://vt.tiktok.com/..."
                  />
                </div>
                <div>
                  <label htmlFor="storeUrlPlatform" className={labelClass}>
                    Nama Platform (opsional)
                  </label>
                  <input
                    id="storeUrlPlatform"
                    type="text"
                    value={data.storeUrlPlatform}
                    onChange={(e) => updateField('storeUrlPlatform', e.target.value)}
                    className={inputClass}
                    placeholder="Tiktok"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Daftar Item Jasa ({data.items.length})
              </p>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex min-h-[40px] lg:min-h-0 items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 lg:py-1.5 text-[13px] lg:text-[12px] font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Item
              </button>
            </div>

            {data.items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center">
                <p className="text-[13px] text-neutral-500">
                  Belum ada item jasa pada invoice ini.
                </p>
                <button
                  type="button"
                  onClick={addItem}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-[12.5px] font-medium text-neutral-800 hover:bg-neutral-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Item Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {data.items.map((item, idx) => {
                  const computedTotal = getLineItemTotal(item);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-neutral-700 tabular-nums">
                          Item #{idx + 1} · {formatRupiah(computedTotal)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveItem(idx, -1)}
                            disabled={idx === 0}
                            title="Geser ke atas"
                            className="flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 disabled:opacity-30"
                          >
                            <ArrowUp className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(idx, 1)}
                            disabled={idx === data.items.length - 1}
                            title="Geser ke bawah"
                            className="flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 disabled:opacity-30"
                          >
                            <ArrowDown className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateItem(item)}
                            title="Duplikat item"
                            className="flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900"
                          >
                            <Copy className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            title="Hapus item"
                            className="flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Judul Layanan</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateItem(item.id, { title: e.target.value })}
                          className={inputClass}
                          placeholder="Sesi Live Hosting TIKTOK"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Detail / Jadwal (enter untuk baris baru)</label>
                        <textarea
                          rows={2}
                          value={item.details}
                          onChange={(e) => updateItem(item.id, { details: e.target.value })}
                          className={`${inputClass} resize-y leading-relaxed`}
                          placeholder="JAM 12.00 - 14.00&#10;Jadwal Tanggal : ..."
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[1fr_1fr_1.4fr]">
                        <div>
                          <label className={labelClass}>Jumlah</label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.id, {
                                quantity: e.target.value === '' ? 0 : Number(e.target.value),
                              })
                            }
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Satuan</label>
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                            className={inputClass}
                            placeholder="Hari"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <label className={labelClass}>Harga Satuan (Rp)</label>
                          <input
                            type="number"
                            min={0}
                            step="1000"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(item.id, {
                                unitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                              })
                            }
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-neutral-600">
                          <input
                            type="checkbox"
                            checked={item.manualTotalEnabled}
                            onChange={(e) =>
                              updateItem(item.id, {
                                manualTotalEnabled: e.target.checked,
                                manualTotal: e.target.checked
                                  ? item.manualTotal || item.quantity * item.unitPrice
                                  : item.quantity * item.unitPrice,
                              })
                            }
                            className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900"
                          />
                          Sesuaikan total baris secara manual (untuk pembulatan)
                        </label>
                        {item.manualTotalEnabled && (
                          <input
                            type="number"
                            min={0}
                            step="1000"
                            value={item.manualTotal}
                            onChange={(e) =>
                              updateItem(item.id, {
                                manualTotal:
                                  e.target.value === '' ? 0 : Number(e.target.value),
                              })
                            }
                            className={`${inputClass} tabular-nums`}
                            placeholder="Masukkan total manual"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'payment' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Rekening Pembayaran
              </p>
              <div>
                <label htmlFor="paymentHeading" className={labelClass}>
                  Judul Bagian
                </label>
                <input
                  id="paymentHeading"
                  type="text"
                  value={data.paymentHeading}
                  onChange={(e) => updateField('paymentHeading', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bankAccountName" className={labelClass}>
                  Atas Nama
                </label>
                <input
                  id="bankAccountName"
                  type="text"
                  value={data.bankAccountName}
                  onChange={(e) => updateField('bankAccountName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="bankName" className={labelClass}>
                    Nama Bank / Metode
                  </label>
                  <input
                    id="bankName"
                    type="text"
                    value={data.bankName}
                    onChange={(e) => updateField('bankName', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="bankAccountNumber" className={labelClass}>
                    No. Rekening
                  </label>
                  <input
                    id="bankAccountNumber"
                    type="text"
                    value={data.bankAccountNumber}
                    onChange={(e) => updateField('bankAccountNumber', e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-neutral-900">
                  Bonus Live
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-neutral-600">
                  <input
                    type="checkbox"
                    checked={data.showBonus}
                    onChange={(e) => updateField('showBonus', e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900"
                  />
                  Tampilkan
                </label>
              </div>
              {data.showBonus && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Label</label>
                    <input
                      type="text"
                      value={data.bonusLabel}
                      onChange={(e) => updateField('bonusLabel', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Nilai Bonus</label>
                    <input
                      type="text"
                      value={data.bonusValue}
                      onChange={(e) => updateField('bonusValue', e.target.value)}
                      className={inputClass}
                      placeholder="+1 Sesi"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Penyesuaian Opsional
              </p>
              <label className="flex min-h-[40px] lg:min-h-0 cursor-pointer items-center justify-between text-[14px] lg:text-[13px] text-neutral-700">
                <span>Tambahkan Diskon</span>
                <input
                  type="checkbox"
                  checked={data.showDiscount}
                  onChange={(e) => updateField('showDiscount', e.target.checked)}
                  className="h-4.5 w-4.5 lg:h-4 lg:w-4 rounded border-neutral-300 accent-neutral-900"
                />
              </label>
              {data.showDiscount && (
                <input
                  type="number"
                  min={0}
                  step="1000"
                  value={data.discountAmount}
                  onChange={(e) =>
                    updateField('discountAmount', e.target.value === '' ? 0 : Number(e.target.value))
                  }
                  className={`${inputClass} tabular-nums`}
                  placeholder="Nominal diskon (Rp)"
                />
              )}

              <label className="flex min-h-[40px] lg:min-h-0 cursor-pointer items-center justify-between text-[14px] lg:text-[13px] text-neutral-700">
                <span>Tambahkan PPN (%)</span>
                <input
                  type="checkbox"
                  checked={data.showTax}
                  onChange={(e) => updateField('showTax', e.target.checked)}
                  className="h-4.5 w-4.5 lg:h-4 lg:w-4 rounded border-neutral-300 accent-neutral-900"
                />
              </label>
              {data.showTax && (
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={data.taxPercent}
                  onChange={(e) =>
                    updateField('taxPercent', e.target.value === '' ? 0 : Number(e.target.value))
                  }
                  className={`${inputClass} tabular-nums`}
                  placeholder="Persentase pajak (mis. 11)"
                />
              )}

              <label className="flex min-h-[40px] lg:min-h-0 cursor-pointer items-center justify-between text-[14px] lg:text-[13px] text-neutral-700">
                <span>Tampilkan Catatan Kaki</span>
                <input
                  type="checkbox"
                  checked={data.showNotes}
                  onChange={(e) => updateField('showNotes', e.target.checked)}
                  className="h-4.5 w-4.5 lg:h-4 lg:w-4 rounded border-neutral-300 accent-neutral-900"
                />
              </label>
              {data.showNotes && (
                <textarea
                  rows={2}
                  value={data.notesText}
                  onChange={(e) => updateField('notesText', e.target.value)}
                  className={inputClass}
                />
              )}
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Contact Person (Footer)
              </p>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label htmlFor="contactPhone" className={labelClass}>
                    Nomor Telepon / WhatsApp
                  </label>
                  <input
                    id="contactPhone"
                    type="text"
                    value={data.contactPhone}
                    onChange={(e) => updateField('contactPhone', e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="contactEmail" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    value={data.contactEmail}
                    onChange={(e) => updateField('contactEmail', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'signature' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="signerName" className={labelClass}>
                  Nama Penandatangan
                </label>
                <input
                  id="signerName"
                  type="text"
                  value={data.signerName}
                  onChange={(e) => updateField('signerName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="signerRole" className={labelClass}>
                  Jabatan / Peran
                </label>
                <input
                  id="signerRole"
                  type="text"
                  value={data.signerRole}
                  onChange={(e) => updateField('signerRole', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Mode Tanda Tangan
              </p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1">
                {(
                  [
                    { id: 'typed', label: 'Kaligrafi' },
                    { id: 'drawn', label: 'Gambar' },
                    { id: 'uploaded', label: 'Unggah' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleSignatureModeChange(mode.id)}
                    className={`min-h-[40px] lg:min-h-0 rounded-md px-2 py-2 lg:py-1.5 text-[13px] lg:text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      data.signatureMode === mode.id
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {data.signatureMode === 'typed' && (
                <div>
                  <label htmlFor="signatureText" className={labelClass}>
                    Teks Tanda Tangan
                  </label>
                  <input
                    id="signatureText"
                    type="text"
                    value={data.signatureText}
                    onChange={(e) => updateField('signatureText', e.target.value)}
                    className={inputClass}
                    placeholder="Septiani"
                  />
                  <div className="mt-3 flex h-20 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50/60">
                    <span className="font-signature-script text-[46px] leading-none text-[#2B2B2B]">
                      {data.signatureText || data.signerName}
                    </span>
                  </div>
                </div>
              )}

              {data.signatureMode === 'drawn' && (
                <SignaturePad
                  value={data.signatureImageData}
                  onChange={(url) => updateField('signatureImageData', url)}
                />
              )}

              {data.signatureMode === 'uploaded' && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleSignatureUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-300 bg-neutral-50/60 px-4 py-6 text-[13px] font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50"
                  >
                    <Upload className="h-4 w-4" />
                    Pilih gambar tanda tangan (PNG/JPG)
                  </button>
                  {data.signatureImageData && (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-neutral-200 bg-white p-3">
                      <img
                        src={data.signatureImageData}
                        alt="Pratinjau tanda tangan"
                        className="max-h-20 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => updateField('signatureImageData', '')}
                        className="text-[12px] font-medium text-red-600 hover:underline"
                      >
                        Hapus gambar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Palet Aksen Sudut
              </p>
              <div className="space-y-2">
                {(Object.keys(INVOICE_THEMES) as ThemeId[]).map((themeId) => {
                  const theme = INVOICE_THEMES[themeId];
                  const selected = data.themeId === themeId;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => updateField('themeId', theme.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-neutral-900 bg-neutral-50 text-neutral-900'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-[13.5px] font-medium">
                        <span
                          className="h-5 w-5 rounded-full border border-black/10"
                          style={{ backgroundColor: theme.swatch }}
                        />
                        {theme.name}
                      </span>
                      {selected && (
                        <span className="text-[12px] font-medium text-neutral-500">
                          Aktif
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Ornamen Visual
              </p>
              <label className="flex min-h-[42px] lg:min-h-0 cursor-pointer items-center justify-between text-[14px] lg:text-[13.5px] text-neutral-700">
                <span>Efek Gradasi Cat Air</span>
                <input
                  type="checkbox"
                  checked={data.showGlow}
                  onChange={(e) => updateField('showGlow', e.target.checked)}
                  className="h-4.5 w-4.5 lg:h-4 lg:w-4 rounded border-neutral-300 accent-neutral-900"
                />
              </label>
              <label className="flex min-h-[42px] lg:min-h-0 cursor-pointer items-center justify-between text-[14px] lg:text-[13.5px] text-neutral-700">
                <span>Ornamen Bintang 4 Sudut</span>
                <input
                  type="checkbox"
                  checked={data.showSparkles}
                  onChange={(e) => updateField('showSparkles', e.target.checked)}
                  className="h-4.5 w-4.5 lg:h-4 lg:w-4 rounded border-neutral-300 accent-neutral-900"
                />
              </label>
            </div>

            <div className="space-y-3 border-t border-neutral-100 pt-4">
              <p className="text-[12.5px] font-semibold text-neutral-900">
                Teks Judul & Penutup
              </p>
              <div>
                <label htmlFor="invoiceTitle" className={labelClass}>
                  Judul Utama
                </label>
                <input
                  id="invoiceTitle"
                  type="text"
                  value={data.invoiceTitle}
                  onChange={(e) => updateField('invoiceTitle', e.target.value)}
                  className={inputClass}
                  placeholder="Invoice"
                />
              </div>
              <div>
                <label htmlFor="footerHeading" className={labelClass}>
                  Ucapan Penutup
                </label>
                <input
                  id="footerHeading"
                  type="text"
                  value={data.footerHeading}
                  onChange={(e) => updateField('footerHeading', e.target.value)}
                  className={inputClass}
                  placeholder="Thank You"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
