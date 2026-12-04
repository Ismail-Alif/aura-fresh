import { setAuthCookie, sendJson } from "../_lib/adminAuth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { success: false, message: "Method not allowed" });
  }
  setAuthCookie(res, "", 0);
  return sendJson(res, 200, {
    success: true,
    message: "Logged out successfully",
  });
}
