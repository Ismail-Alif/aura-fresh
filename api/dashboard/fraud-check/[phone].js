import {
  getCurrentAdmin,
  getBackendBaseUrl,
  sendJson,
  proxyBackendJson,
} from "../../_lib/adminAuth.js";

export default async function handler(req, res) {
  const admin = getCurrentAdmin(req);
  if (!admin) {
    return sendJson(res, 401, { error: "Unauthorized" });
  }

  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  const phone = req.query?.phone;
  if (!phone) {
    return sendJson(res, 400, { error: "Phone number is required" });
  }

  const baseUrl = getBackendBaseUrl();
  return proxyBackendJson(
    res,
    `${baseUrl}/of/order/fraud-check/${encodeURIComponent(phone)}`,
    {},
    "Failed to check fraud"
  );
}
