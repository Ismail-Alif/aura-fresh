import {
  getCurrentAdmin,
  getBackendBaseUrl,
  readJsonBody,
  sendJson,
  proxyBackendJson,
} from "../_lib/adminAuth.js";

export default async function handler(req, res) {
  const admin = getCurrentAdmin(req);
  if (!admin) {
    return sendJson(res, 401, { error: "Unauthorized" });
  }

  const baseUrl = getBackendBaseUrl();

  if (req.method === "GET") {
    return proxyBackendJson(
      res,
      `${baseUrl}/of/order/system-settings`,
      {},
      "Failed to fetch settings"
    );
  }

  if (req.method === "POST") {
    const body = await readJsonBody(req);
    return proxyBackendJson(
      res,
      `${baseUrl}/of/order/system-settings`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
      "Failed to update settings"
    );
  }

  return sendJson(res, 405, { error: "Method not allowed" });
}
