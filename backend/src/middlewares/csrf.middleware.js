import { doubleCsrf } from "csrf-csrf";

const isProduction = process.env.NODE_ENV === "production";

const {
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  // Secret key from .env
  getSecret: () => process.env.CSRF_SECRET,

  // Bind CSRF token to the logged-in user's JWT
  getSessionIdentifier: (req) => req.cookies?.token || "",

  // Different cookie name for local development and production
  cookieName: isProduction
    ? "__Host-csrf-token"
    : "csrf-token",

  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
  },
});

export {
  generateCsrfToken,
  doubleCsrfProtection,
};