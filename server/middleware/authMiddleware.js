import jwt from "jsonwebtoken";
import User from "../models/User.js";

function extractToken(req) {
  const authHeader = req.headers?.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.gtt_token) {
    return String(req.cookies.gtt_token).trim();
  }
  if (req.cookies?.token) {
    return String(req.cookies.token).trim();
  }
  return "";
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Server authentication configuration is incomplete.",
      });
    }

    const decoded = jwt.verify(token, secret);
    const userId = decoded.id || decoded._id || decoded.userId;

    const user = await User.findById(userId).select("-password -passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.isActive === false || user.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "Account is inactive or suspended.",
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
}

export function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());
  return (req, res, next) => {
    const role = String(req.user?.role || "user").toLowerCase();
    if (!normalizedAllowed.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }
    return next();
  };
}