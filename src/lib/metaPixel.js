export const FB_PIXEL_ID = import.meta.env.VITE_AURAFRESH_PIXEL_ID || "1950481669694178";
const API_FALLBACK_BASE = "https://api.vocabjoy.com";

export const getClientCookie = (name) => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
};

export const setClientCookie = (name, value, days = 90) => {
  if (typeof document === "undefined") return;
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch {}
};

export const getFbp = () => {
  let fbp = getClientCookie("_fbp");
  if (fbp) return fbp;

  if (typeof window !== "undefined") {
    try {
      fbp = localStorage.getItem("af_fbp");
      if (fbp) {
        setClientCookie("_fbp", fbp, 90);
        return fbp;
      }
      const rand = Math.floor(Math.random() * 9000000000 + 1000000000);
      fbp = `fb.1.${Date.now()}.${rand}`;
      localStorage.setItem("af_fbp", fbp);
      setClientCookie("_fbp", fbp, 90);
      return fbp;
    } catch {}
  }
  return `fb.1.${Date.now()}.${Math.floor(Math.random() * 9000000000 + 1000000000)}`;
};

const FBC_STORAGE_KEY = "af_fbc_attr";
const FBC_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const getFbc = () => {
  const cookieFbc = getClientCookie("_fbc");
  if (cookieFbc) return cookieFbc;

  if (typeof window !== "undefined") {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const fbclid = urlParams.get("fbclid");
      if (fbclid) {
        const generatedFbc = `fb.1.${Date.now()}.${fbclid}`;
        setClientCookie("_fbc", generatedFbc, 90);
        localStorage.setItem(
          FBC_STORAGE_KEY,
          JSON.stringify({ fbc: generatedFbc, fbclid, savedAt: Date.now() })
        );
        return generatedFbc;
      }

      const storedRaw = localStorage.getItem(FBC_STORAGE_KEY);
      if (storedRaw) {
        const stored = JSON.parse(storedRaw);
        if (stored && Date.now() - stored.savedAt < FBC_MAX_AGE_MS && stored.fbc) {
          setClientCookie("_fbc", stored.fbc, 90);
          return stored.fbc;
        }
      }
    } catch {}
  }
  return null;
};

export const getExternalId = () => {
  if (typeof window === "undefined") return "";
  try {
    let vid = localStorage.getItem("af_vid");
    if (!vid) {
      vid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `af_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem("af_vid", vid);
    }
    return vid;
  } catch {
    return "";
  }
};

export const generateEventId = (prefix = "af") => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

export const whenFbqReady = (callback, timeoutMs = 8000) => {
  if (typeof window === "undefined") return () => {};
  if (typeof window.fbq === "function") {
    callback();
    return () => {};
  }
  const startedAt = Date.now();
  const timer = setInterval(() => {
    if (typeof window.fbq === "function" || Date.now() - startedAt >= timeoutMs) {
      clearInterval(timer);
      callback();
    }
  }, 300);
  return () => clearInterval(timer);
};

export const fbqTrack = (eventName, customData = {}, options = {}) => {
  whenFbqReady(() => {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      try {
        if (options.eventID) {
          window.fbq("track", eventName, customData, { eventID: options.eventID });
        } else {
          window.fbq("track", eventName, customData);
        }
      } catch (e) {
        console.warn(`[FB Pixel] Error tracking ${eventName}:`, e);
      }
    }
  });
};

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export const toEnglishDigits = (value) => {
  return String(value || "")
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/\D/g, "");
};

export const normalizeBdPhone = (raw) => {
  let digits = toEnglishDigits(raw);
  if (digits.startsWith("880") && digits.length >= 12) digits = digits.slice(2);
  else if (digits.startsWith("88") && digits.length === 12 && digits[2] === "0") digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith("1")) digits = "0" + digits;
  return digits;
};

export const validateBdPhone = (raw) => {
  const phone = normalizeBdPhone(raw);
  if (!phone) return { ok: false, phone, message: "মোবাইল নম্বর লিখুন।" };

  if (phone.length < 11) {
    const diff = 11 - phone.length;
    return { ok: false, phone, message: `আপনার নম্বরে ${diff}টি ডিজিট কম আছে।` };
  }
  if (phone.length > 11) {
    const diff = phone.length - 11;
    return { ok: false, phone, message: `আপনার নম্বরে ${diff}টি ডিজিট বেশি আছে।` };
  }
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    return { ok: false, phone, message: "নম্বরটি 013 থেকে 019 দিয়ে শুরু হতে হবে (যেমন: 017XXXXXXXX)।" };
  }
  return { ok: true, phone, message: "" };
};

async function dispatchCapi(payload) {
  try {
    const res = await fetch("/api/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (res.ok) return;
  } catch {}
  try {
    await fetch(`${API_FALLBACK_BASE}/of/capi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch (err) {
    console.warn("[CAPI Dispatch Error]:", err);
  }
}

export const trackMetaEvent = async ({
  eventName,
  eventId: providedEventId,
  eventData = {},
  userData = {},
}) => {
  if (typeof window === "undefined") return "";

  const eventId = providedEventId || generateEventId(eventName.toLowerCase().slice(0, 4));
  fbqTrack(eventName, eventData, { eventID: eventId });

  const fbp = getFbp();
  const fbc = getFbc();
  const externalId = getExternalId();

  dispatchCapi({
    eventName,
    eventId,
    eventUrl: window.location.href,
    fbc,
    fbp,
    externalId,
    eventData,
    name: userData.name,
    phone: userData.phone,
    address: userData.address,
  });

  return eventId;
};

export const trackViewContent = (product) => {
  const customData = {
    content_ids: [product.id],
    content_name: product.bnTitle || product.name || "AuraFresh Air Purifier",
    content_type: "product",
    value: product.price,
    currency: "BDT",
  };

  return trackMetaEvent({
    eventName: "ViewContent",
    eventData: customData,
  });
};

let hasInitiatedCheckout = false;
let initiateCheckoutEventId = "";

export const trackInitiateCheckout = (options = {}) => {
  if (typeof window === "undefined") return "";

  const isEnrichment = Boolean(options.extraUserData?.phone);
  if (hasInitiatedCheckout && !isEnrichment) {
    return initiateCheckoutEventId;
  }

  if (!initiateCheckoutEventId) {
    initiateCheckoutEventId = generateEventId("ic");
  }
  const eventId = initiateCheckoutEventId;

  const product = options.product || {
    id: "pro-multi-room-500g",
    bnTitle: "Single Room Kitchen Pack (৫০০ গ্রাম)",
    price: 999,
  };

  const customData = {
    content_ids: [product.id],
    content_name: product.bnTitle || product.name,
    content_type: "product",
    value: product.price,
    currency: "BDT",
    source: options.source || "checkout_interaction",
  };

  if (!hasInitiatedCheckout) {
    fbqTrack("InitiateCheckout", customData, { eventID: eventId });
    hasInitiatedCheckout = true;
  }

  const fbp = getFbp();
  const fbc = getFbc();
  const externalId = getExternalId();

  dispatchCapi({
    eventName: "InitiateCheckout",
    eventId,
    eventUrl: window.location.href,
    eventData: customData,
    fbc,
    fbp,
    externalId,
    phone: options.extraUserData?.phone || null,
    name: options.extraUserData?.name || null,
  });

  return eventId;
};

export const trackPurchase = async (order) => {
  const eventId = order.orderId;
  const customData = {
    content_ids: [order.productId || "pro-multi-room-500g"],
    content_name: order.product || "AuraFresh Air Purifier",
    content_type: "product",
    value: order.grandTotal,
    currency: "BDT",
    num_items: order.quantity || 1,
  };

  return trackMetaEvent({
    eventName: "Purchase",
    eventId,
    eventData: customData,
    userData: {
      name: order.customerName,
      phone: order.customerPhone,
      address: {
        city: order.customerAddress ? order.customerAddress.slice(0, 50) : undefined,
        country: "bd",
      },
    },
  });
};

export async function submitOrderToBackend(orderPayload) {
  const directPayload = {
    name: orderPayload.customerName,
    phone: orderPayload.customerPhone,
    address: orderPayload.customerAddress,
    productId: orderPayload.productId || "pro-multi-room-500g",
    price: orderPayload.subtotal / (orderPayload.quantity || 1),
    quantity: orderPayload.quantity || 1,
    deliveryArea: orderPayload.deliveryArea,
    deliveryCharge: orderPayload.deliveryCharge,
    totalAmount: orderPayload.grandTotal,
    paymentMethod: orderPayload.paymentMethod || "COD",
    source: "fresh.aervobd.com",
    fbp: getFbp(),
    fbc: getFbc(),
    attribution: {
      landing_page: "https://fresh.aervobd.com",
      referer: typeof document !== "undefined" ? document.referrer : "",
    },
  };

  try {
    const res = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(directPayload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {}

  const fallbackRes = await fetch(`${API_FALLBACK_BASE}/of/order/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(directPayload),
  });
  return await fallbackRes.json();
}
