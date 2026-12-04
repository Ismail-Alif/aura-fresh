import crypto from "node:crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "alifhismail@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234567890";
const AUTH_SECRET =
  process.env.AUTH_SECRET || "aurafresh_admin_secret_key_2026_super_safe";

export const COOKIE_NAME = "aurafresh_admin_session";

export function getBackendBaseUrl() {
  return (
    process.env.BACKEND_API_URL ||
    process.env.VITE_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.vocabjoy.com"
  );
}

export function verifyAdminCredentials(email, password) {
  if (!email || !password) return false;
  return (
    String(email).trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase() &&
    String(password).trim() === ADMIN_PASSWORD.trim()
  );
}

export function createAdminToken(user) {
  const payload = {
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payloadBase64)
    .digest("base64url");
  return `${payloadBase64}.${signature}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadBase64, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadBase64, "base64url").toString("utf8")
    );
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return {
      email: payload.email,
      name: payload.name || "Alif Ismail",
      role: "admin",
    };
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return result;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function getCurrentAdmin(req) {
  const authHeader = req?.headers?.authorization || req?.headers?.Authorization;
  if (authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const headerToken = authHeader.slice(7).trim();
    const user = verifyAdminToken(headerToken);
    if (user) return user;
  }

  const cookies = parseCookies(req?.headers?.cookie);
  return verifyAdminToken(cookies[COOKIE_NAME]);
}

export async function readJsonBody(req) {
  if (req?.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req?.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

export function setAuthCookie(res, token, maxAgeSeconds) {
  const isProd = process.env.NODE_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) {
    parts.push("Secure");
  }
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function sendJson(res, status, data) {
  if (typeof res.status === "function" && typeof res.json === "function") {
    return res.status(status).json(data);
  }
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

export async function proxyBackendJson(res, url, options = {}, fallbackError = "Request failed") {
  try {
    const upstream = await fetch(url, options);
    const text = await upstream.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { success: upstream.ok, message: text || fallbackError };
    }
    return sendJson(res, upstream.status, data);
  } catch (error) {
    const message = error instanceof Error ? error.message : fallbackError;
    return sendJson(res, 500, { success: false, error: message });
  }
}
