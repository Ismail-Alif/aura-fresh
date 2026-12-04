import { getCurrentAdmin, sendJson } from "../_lib/adminAuth.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { authenticated: false, message: "Method not allowed" });
  }
  const user = getCurrentAdmin(req);
  if (!user) {
    return sendJson(res, 401, { authenticated: false });
  }
  return sendJson(res, 200, { authenticated: true, user });
}
