import {
  verifyAdminCredentials,
  createAdminToken,
  readJsonBody,
  setAuthCookie,
  sendJson,
} from "../_lib/adminAuth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { success: false, message: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const { email, password } = body || {};

    if (!email || !password || !verifyAdminCredentials(email, password)) {
      return sendJson(res, 401, {
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = {
      email: String(email).trim().toLowerCase(),
      name: "Alif Ismail",
      role: "admin",
    };

    const token = createAdminToken(user);
    setAuthCookie(res, token, 7 * 24 * 60 * 60);

    return sendJson(res, 200, {
      success: true,
      message: "Sign in successful",
      user,
      token,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return sendJson(res, 500, { success: false, message });
  }
}
