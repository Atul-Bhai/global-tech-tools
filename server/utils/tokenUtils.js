import crypto from "crypto";
import jwt from "jsonwebtoken";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
  if (!secret || typeof secret !== "string" || secret.trim().length < 16) {
    throw new Error("JWT secret is missing or too short in environment variables.");
  }
  return secret.trim();
}

export function signAuthToken(user, expiresIn = process.env.JWT_EXPIRES_IN || "7d") {
  const payload = {
    sub: String(user._id || user.id),
    role: user.role || "user",
    tv: Number(user.tokenVersion || 0),
  };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn,
    issuer: "global-tech-tools-api",
    audience: "global-tech-tools-client",
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    issuer: "global-tech-tools-api",
    audience: "global-tech-tools-client",
  });
}

export function generateRandomToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function hashToken(rawToken) {
  return crypto
    .createHash("sha256")
    .update(String(rawToken || ""))
    .digest("hex");
}

export function getAuthCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}