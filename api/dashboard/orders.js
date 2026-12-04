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
    const reqUrl = new URL(req.url, "http://localhost");
    const queryString = reqUrl.searchParams.toString();
    const url = `${baseUrl}/of/order/all${queryString ? `?${queryString}` : ""}`;
    return proxyBackendJson(
      res,
      url,
      { headers: { "Content-Type": "application/json" } },
      "Failed to fetch orders"
    );
  }

  if (req.method === "PATCH") {
    const body = await readJsonBody(req);
    const { id, status } = body || {};

    if (!id || !status) {
      return sendJson(res, 400, { error: "id and status are required" });
    }

    return proxyBackendJson(
      res,
      `${baseUrl}/of/order/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      },
      "Failed to update order status"
    );
  }

  return sendJson(res, 405, { error: "Method not allowed" });
}
