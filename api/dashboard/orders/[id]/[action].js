import {
  getCurrentAdmin,
  getBackendBaseUrl,
  sendJson,
  proxyBackendJson,
} from "../../../_lib/adminAuth.js";

const ACTION_CONFIG = {
  "retry-courier": { path: "retry-courier", method: "POST" },
  "retry-capi": { path: "retry-capi", method: "POST" },
  "confirm-phone": { path: "confirm-phone", method: "PATCH" },
  archive: { path: "archive", method: "PATCH" },
};

export default async function handler(req, res) {
  const admin = getCurrentAdmin(req);
  if (!admin) {
    return sendJson(res, 401, { error: "Unauthorized" });
  }

  if (req.method !== "POST" && req.method !== "PATCH") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  const id = req.query?.id;
  const action = req.query?.action;
  const cfg = ACTION_CONFIG[action];

  if (!id || !cfg) {
    return sendJson(res, 400, { error: "Invalid action" });
  }

  const baseUrl = getBackendBaseUrl();
  const url = `${baseUrl}/of/order/${encodeURIComponent(id)}/${cfg.path}`;

  return proxyBackendJson(
    res,
    url,
    {
      method: cfg.method,
      headers: { "Content-Type": "application/json" },
    },
    `Failed to perform ${action}`
  );
}
