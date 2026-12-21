import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

export type PaymentMethodKey = "wise" | "paypal" | "upi";

export interface PaymentMethodConfig {
  enabled: boolean;
  name: string;
  id: string;
  instruction: string;
  qrCode: string;
  unavailableMessage: string;
}

export interface PaymentSettings {
  defaultMethod: PaymentMethodKey;
  usdToInrRate: number;
  verificationNotice: string;
  methods: Record<PaymentMethodKey, PaymentMethodConfig>;
  updatedAt?: any;
}

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  defaultMethod: "wise",
  usdToInrRate: 83,
  verificationNotice:
    "Payments are manually verified within 1 hour. After verification, download link and receipt will be sent to your email.",
  methods: {
    wise: {
      enabled: true,
      name: "Wise (International)",
      id: "@ankitraj8",
      instruction:
        "Scan the Wise QR code or send payment directly to our Wise email address.",
      qrCode:
        "https://res.cloudinary.com/df5rgwdng/image/upload/v1783355648/Wise_edq4d5.png",
      unavailableMessage: "Wise payments are temporarily unavailable.",
    },
    paypal: {
      enabled: true,
      name: "PayPal (International)",
      id: "@Gunjan188",
      instruction:
        "Scan the PayPal QR code or send payment directly to our PayPal email address.",
      qrCode:
        "https://res.cloudinary.com/df5rgwdng/image/upload/v1783353147/paypal_a8raqu.png",
      unavailableMessage: "PayPal payments are temporarily unavailable.",
    },
    upi: {
      enabled: false,
      name: "UPI (India)",
      id: "6299830102@ptaxis",
      instruction:
        "Open your UPI app (GPay, PhonePe, Paytm, etc.), scan the QR code or enter the UPI ID to make the payment.",
      qrCode:
        "https://res.cloudinary.com/df5rgwdng/image/upload/v1783354889/photo_2026-07-06_21-44-09_wojtrv.jpg",
      unavailableMessage: "UPI payments are currently being set up.",
    },
  },
};

const PAYMENT_SETTINGS_DOC = doc(db, "settings", "payment");

export function mergePaymentSettings(raw?: Partial<PaymentSettings> | null): PaymentSettings {
  if (!raw) return DEFAULT_PAYMENT_SETTINGS;

  const validMethods: PaymentMethodKey[] = ["wise", "paypal", "upi"];
  const defaultMethod: PaymentMethodKey =
    raw.defaultMethod && validMethods.includes(raw.defaultMethod)
      ? raw.defaultMethod
      : DEFAULT_PAYMENT_SETTINGS.defaultMethod;

  const rate =
    typeof raw.usdToInrRate === "number" && Number.isFinite(raw.usdToInrRate) && raw.usdToInrRate > 0
      ? raw.usdToInrRate
      : DEFAULT_PAYMENT_SETTINGS.usdToInrRate;

  const mergeMethod = (key: PaymentMethodKey): PaymentMethodConfig => {
    const base = DEFAULT_PAYMENT_SETTINGS.methods[key];
    const incoming = raw.methods?.[key];
    if (!incoming) return { ...base };
    return {
      enabled: typeof incoming.enabled === "boolean" ? incoming.enabled : base.enabled,
      name: typeof incoming.name === "string" && incoming.name.trim() ? incoming.name : base.name,
      id: typeof incoming.id === "string" ? incoming.id : base.id,
      instruction:
        typeof incoming.instruction === "string" ? incoming.instruction : base.instruction,
      qrCode: typeof incoming.qrCode === "string" ? incoming.qrCode : base.qrCode,
      unavailableMessage:
        typeof incoming.unavailableMessage === "string"
          ? incoming.unavailableMessage
          : base.unavailableMessage,
    };
  };

  return {
    defaultMethod,
    usdToInrRate: rate,
    verificationNotice:
      typeof raw.verificationNotice === "string" && raw.verificationNotice.trim()
        ? raw.verificationNotice
        : DEFAULT_PAYMENT_SETTINGS.verificationNotice,
    methods: {
      wise: mergeMethod("wise"),
      paypal: mergeMethod("paypal"),
      upi: mergeMethod("upi"),
    },
    updatedAt: raw.updatedAt,
  };
}

export async function fetchPaymentSettings(): Promise<PaymentSettings> {
  try {
    const snap = await getDoc(PAYMENT_SETTINGS_DOC);
    if (!snap.exists()) {
      return DEFAULT_PAYMENT_SETTINGS;
    }
    return mergePaymentSettings(snap.data() as Partial<PaymentSettings>);
  } catch (err) {
    console.error("Failed to fetch payment settings:", err);
    return DEFAULT_PAYMENT_SETTINGS;
  }
}

export function subscribePaymentSettings(
  callback: (settings: PaymentSettings) => void
): () => void {
  return onSnapshot(
    PAYMENT_SETTINGS_DOC,
    (snap) => {
      if (!snap.exists()) {
        callback(DEFAULT_PAYMENT_SETTINGS);
        return;
      }
      callback(mergePaymentSettings(snap.data() as Partial<PaymentSettings>));
    },
    (err) => {
      console.error("Failed to subscribe to payment settings:", err);
      callback(DEFAULT_PAYMENT_SETTINGS);
    }
  );
}

export async function savePaymentSettings(
  settings: PaymentSettings
): Promise<{ success: boolean; error?: string }> {
  try {
    const sanitized = {
      defaultMethod: settings.defaultMethod,
      usdToInrRate: Math.max(1, Number(settings.usdToInrRate) || 83),
      verificationNotice: settings.verificationNotice.trim().slice(0, 500),
      methods: {
        wise: {
          enabled: Boolean(settings.methods.wise.enabled),
          name: settings.methods.wise.name.trim().slice(0, 80),
          id: settings.methods.wise.id.trim().slice(0, 160),
          instruction: settings.methods.wise.instruction.trim().slice(0, 500),
          qrCode: settings.methods.wise.qrCode.trim().slice(0, 1000),
          unavailableMessage: settings.methods.wise.unavailableMessage.trim().slice(0, 240),
        },
        paypal: {
          enabled: Boolean(settings.methods.paypal.enabled),
          name: settings.methods.paypal.name.trim().slice(0, 80),
          id: settings.methods.paypal.id.trim().slice(0, 160),
          instruction: settings.methods.paypal.instruction.trim().slice(0, 500),
          qrCode: settings.methods.paypal.qrCode.trim().slice(0, 1000),
          unavailableMessage: settings.methods.paypal.unavailableMessage.trim().slice(0, 240),
        },
        upi: {
          enabled: Boolean(settings.methods.upi.enabled),
          name: settings.methods.upi.name.trim().slice(0, 80),
          id: settings.methods.upi.id.trim().slice(0, 160),
          instruction: settings.methods.upi.instruction.trim().slice(0, 500),
          qrCode: settings.methods.upi.qrCode.trim().slice(0, 1000),
          unavailableMessage: settings.methods.upi.unavailableMessage.trim().slice(0, 240),
        },
      },
      updatedAt: serverTimestamp(),
    };

    await setDoc(PAYMENT_SETTINGS_DOC, sanitized, { merge: true });
    return { success: true };
  } catch (err: any) {
    console.error("Failed to save payment settings:", err);
    return { success: false, error: err?.message || "Failed to save payment settings" };
  }
}
