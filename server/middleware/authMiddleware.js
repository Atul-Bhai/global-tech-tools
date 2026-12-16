import User from "../models/User.js";
import { verifyAuthToken } from "../utils/tokenUtils.js";
import { sendError } from "./errorMiddleware.js";

export const ROLE_RANK = {
  user: 1,
  support: 2,
  editor: 3,
  admin: 4,
  super_admin: 5,
};

function extractToken(req) {
  const authHeader = req.headers?.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && typeof req.cookies.gtt_token === "string") {
    return req.cookies.gtt_token.trim();
  }
  return "";
}

async function loadActiveUserFromToken(token) {
  if (!token) return null;

  const decoded = verifyAuthToken(token);
  if (!decoded?.sub) return null;

  const user = await User.findById(decoded.sub).select(
    "+passwordHash"
  );

  if (!user) return null;
  if (user.status === "suspended" || user.status === "deleted") {
    return { blocked: true, reason: `Account is ${user.status}.` };
  }

  const tokenTv = Number(decoded.tv ?? 0);
  const currentTv = Number(user.tokenVersion ?? 0);
  if (tokenTv !== currentTv) {
    return { blocked: true, reason: "Session expired. Please log in again." };
  }

  return { user };
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, {
        status: 401,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      });
    }

    const result = await loadActiveUserFromToken(token);
    if (!result || result.blocked || !result.user) {
      return sendError(res, {
        status: 401,
        code: "INVALID_SESSION",
        message: result?.reason || "Invalid or expired session.",
      });
    }

    const safeUser = result.user.toObject();
    delete safeUser.passwordHash;
    req.user = safeUser;
    return next();
  } catch (err) {
    return sendError(res, {
      status: 401,
      code: "AUTH_FAILED",
      message: "Invalid or expired authentication token.",
    });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const result = await loadActiveUserFromToken(token);
    if (result?.user) {
      const safeUser = result.user.toObject();
      delete safeUser.passwordHash;
      req.user = safeUser;
    } else {
      req.user = null;
    }
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export function requireRole(...allowedRoles) {
  const flatRoles = allowedRoles.flat().filter(Boolean);

  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, {
        status: 401,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      });
    }

    const userRole = req.user.role || "user";
    if (userRole === "super_admin") {
      return next();
    }

    if (!flatRoles.includes(userRole)) {
      return sendError(res, {
        status: 403,
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
      });
    }

    return next();
  };
}

export function requirePermission(...requiredPermissions) {
  const needed = requiredPermissions.flat().filter(Boolean);

  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, {
        status: 401,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      });
    }

    if (req.user.role === "super_admin") {
      return next();
    }

    const userPerms = Array.isArray(req.user.permissions)
      ? req.user.permissions
      : [];

    const hasAll = needed.every(
      (perm) => userPerms.includes("*") || userPerms.includes(perm)
    );

    if (!hasAll) {
      return sendError(res, {
        status: 403,
        code: "MISSING_PERMISSION",
        message: "Insufficient permissions for this resource.",
      });
    }

    return next();
  };
}