import React, { useEffect, useRef, useState } from "react";
import {
  Save,
  RotateCcw,
  Upload,
  Loader2,
  CreditCard,
  Image as ImageIcon,
  Check,
} from "lucide-react";
import {
  DEFAULT_PAYMENT_SETTINGS,
  PaymentMethodConfig,
  PaymentMethodKey,
  PaymentSettings,
  fetchPaymentSettings,
  savePaymentSettings,
} from "../services/paymentSettingsService";
import { uploadScreenshot } from "../services/orderService";

interface PaymentSettingsAdminProps {
  showToast: (message: string, type: "success" | "error") => void;
}

const METHOD_TABS: { key: PaymentMethodKey; label: string; currency: string }[] = [
  { key: "wise", label: "Wise", currency: "USD" },
  { key: "paypal", label: "PayPal", currency: "USD" },
  { key: "upi", label: "UPI", currency: "INR" },
];

export default function PaymentSettingsAdmin({ showToast }: PaymentSettingsAdminProps) {
  const [settings, setSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);
  const [activeTab, setActiveTab] = useState<PaymentMethodKey>("wise");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetchPaymentSettings().then((data) => {
      if (active) {
        setSettings(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateMethodField = <K extends keyof PaymentMethodConfig>(
    methodKey: PaymentMethodKey,
    field: K,
    value: PaymentMethodConfig[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      methods: {
        ...prev.methods,
        [methodKey]: {
          ...prev.methods[methodKey],
          [field]: value,
        },
      },
    }));
  };

  const handleSave = async () => {
    if (!Number.isFinite(settings.usdToInrRate) || settings.usdToInrRate <= 0) {
      showToast("USD to INR rate must be greater than 0.", "error");
      return;
    }

    setSaving(true);
    const result = await savePaymentSettings(settings);
    setSaving(false);

    if (result.success) {
      showToast("Payment details saved and synced to checkout.", "success");
    } else {
      showToast(result.error || "Could not save payment details.", "error");
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_PAYMENT_SETTINGS);
    showToast("Defaults loaded. Click Save Changes to apply.", "success");
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQr(true);
    try {
      const url = await uploadScreenshot(file);
      updateMethodField(activeTab, "qrCode", url);
      showToast("QR code uploaded. Click Save Changes to publish.", "success");
    } catch (err: any) {
      showToast(err?.message || "QR upload failed. You can paste an image URL instead.", "error");
    } finally {
      setUploadingQr(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const activeMethod = settings.methods[activeTab];

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 flex flex-col items-center justify-center text-[#6E6E73]">
        <Loader2 className="w-6 h-6 animate-spin mb-3 text-[#1D1D1F]" />
        <p className="text-sm font-medium">Loading payment settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-2xl text-[#1D1D1F] tracking-tight">
            Payment Details
          </h3>
          <p className="text-sm text-[#6E6E73] mt-0.5">
            Changes update the checkout payment page for all customers immediately after saving.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-black/10 bg-white hover:bg-[#F5F5F7] text-sm font-medium text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#6E6E73]" />
            Reset defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      {/* General Checkout Settings */}
      <section className="bg-white rounded-2xl border border-black/[0.06] p-6 space-y-5 shadow-xs">
        <div className="flex items-center gap-2.5 pb-4 border-b border-black/[0.06]">
          <CreditCard className="w-4 h-4 text-[#FC7301]" />
          <h4 className="font-semibold text-[15px] text-[#1D1D1F]">General checkout settings</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#1D1D1F]">
              Default payment method
            </label>
            <select
              value={settings.defaultMethod}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  defaultMethod: e.target.value as PaymentMethodKey,
                }))
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors"
            >
              {METHOD_TABS.map((tab) => (
                <option key={tab.key} value={tab.key}>
                  {settings.methods[tab.key].name || tab.label}
                  {settings.methods[tab.key].enabled ? "" : " (Disabled)"}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#1D1D1F]">
              USD to INR conversion rate
            </label>
            <input
              type="number"
              min={1}
              step="0.01"
              value={settings.usdToInrRate}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  usdToInrRate: parseFloat(e.target.value) || 0,
                }))
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] tabular-nums outline-none transition-colors"
            />
            <p className="text-xs text-[#86868B]">
              Used for UPI checkout when a product does not have a custom INR price.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#1D1D1F]">
            Verification notice
          </label>
          <textarea
            rows={2}
            maxLength={500}
            value={settings.verificationNotice}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                verificationNotice: e.target.value,
              }))
            }
            placeholder="Shown below the Submit Order button..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors resize-none"
          />
        </div>
      </section>

      {/* Payment Methods Editor */}
      <section className="bg-white rounded-2xl border border-black/[0.06] overflow-hidden shadow-xs">
        {/* Segmented Method Switcher */}
        <div className="p-4 border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5F5F7]">
            {METHOD_TABS.map((tab) => {
              const isSelected = activeTab === tab.key;
              const isEnabled = settings.methods[tab.key].enabled;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? "bg-white text-[#1D1D1F] shadow-xs"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-[11px] text-[#86868B]">{tab.currency}</span>
                  {!isEnabled && (
                    <span className="text-[11px] text-amber-600 font-medium">Off</span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => updateMethodField(activeTab, "enabled", !activeMethod.enabled)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              activeMethod.enabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                : "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
            }`}
          >
            {activeMethod.enabled ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Active on checkout
              </>
            ) : (
              "Disabled (Coming soon)"
            )}
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Fields Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1D1D1F]">
                  Display name
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={activeMethod.name}
                  onChange={(e) => updateMethodField(activeTab, "name", e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1D1D1F]">
                  {activeTab === "upi" ? "UPI ID" : `${activeTab.toUpperCase()} ID / Handle / Email`}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={activeMethod.id}
                  onChange={(e) => updateMethodField(activeTab, "id", e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm font-mono text-[#1D1D1F] outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1D1D1F]">
                Customer instructions
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={activeMethod.instruction}
                onChange={(e) => updateMethodField(activeTab, "instruction", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1D1D1F]">
                QR code image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  maxLength={1000}
                  value={activeMethod.qrCode}
                  onChange={(e) => updateMethodField(activeTab, "qrCode", e.target.value)}
                  placeholder="https://..."
                  className="flex-1 h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors"
                />
                <button
                  type="button"
                  disabled={uploadingQr}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 h-11 rounded-xl border border-black/10 bg-white hover:bg-[#F5F5F7] text-xs font-semibold text-[#1D1D1F] transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {uploadingQr ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploadingQr ? "Uploading..." : "Upload"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleQrUpload}
                  className="hidden"
                />
              </div>
            </div>

            {!activeMethod.enabled && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1D1D1F]">
                  Message shown while disabled
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={activeMethod.unavailableMessage}
                  onChange={(e) =>
                    updateMethodField(activeTab, "unavailableMessage", e.target.value)
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-sm text-[#1D1D1F] outline-none transition-colors"
                />
              </div>
            )}
          </div>

          {/* Live QR Preview Column */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-[240px] aspect-square rounded-2xl bg-[#F5F5F7] border border-black/[0.06] flex items-center justify-center overflow-hidden p-3">
              {activeMethod.qrCode ? (
                <img
                  src={activeMethod.qrCode}
                  alt={`${activeMethod.name} QR preview`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-xl"
                />
              ) : (
                <div className="flex flex-col items-center text-[#86868B] gap-2">
                  <ImageIcon className="w-8 h-8" />
                  <span className="text-xs">No QR image set</span>
                </div>
              )}
            </div>
            <p className="text-xs text-[#6E6E73] mt-3 text-center">
              Live QR preview for <span className="font-semibold text-[#1D1D1F]">{activeMethod.name}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
