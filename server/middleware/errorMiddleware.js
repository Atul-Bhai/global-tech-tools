export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error.";

  if (err.name === "ValidationError") {
    statusCode = 400;
    const details = Object.values(err.errors || {}).map((e) => e.message);
    message = details.length > 0 ? details.join(", ") : "Validation error.";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path || "resource"}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "record";
    message = `Duplicate value for ${field}.`;
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired session token.";
  }

  if (process.env.NODE_ENV !== "production" && statusCode >= 500) {
    console.error("Server Error:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Something went wrong on the server."
      : message,
  });
}