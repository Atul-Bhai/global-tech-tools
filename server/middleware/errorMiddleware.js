export function sendSuccess(
  res,
  { status = 200, message = "OK", data = null, meta = undefined } = {}
) {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(status).json(payload);
}

export function sendError(
  res,
  statusOrOptions = 500,
  message = "Internal server error",
  code = "INTERNAL_ERROR",
  errors = undefined
) {
  let status = 500;
  let finalMessage = message;
  let finalCode = code;
  let finalErrors = errors;

  if (typeof statusOrOptions === "object" && statusOrOptions !== null) {
    status = Number(statusOrOptions.status || statusOrOptions.statusCode) || 500;
    finalMessage = statusOrOptions.message || "Internal server error";
    finalCode = statusOrOptions.code || "INTERNAL_ERROR";
    finalErrors = statusOrOptions.errors;
  } else {
    status = Number(statusOrOptions) || 500;
  }

  const payload = {
    success: false,
    message: finalMessage,
    code: finalCode,
  };

  if (finalErrors !== undefined && finalErrors !== null) {
    payload.errors = finalErrors;
  }

  return res.status(status).json(payload);
}

export function parsePagination(
  query = {},
  { defaultLimit = 20, maxLimit = 100 } = {}
) {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildPaginationMeta({ total = 0, page = 1, limit = 20 }) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export function parseSort(
  sortParam,
  allowedFields = ["createdAt"],
  fallback = "-createdAt"
) {
  const input =
    typeof sortParam === "string" && sortParam.trim() ? sortParam.trim() : fallback;
  const parts = input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const sortObj = {};
  for (const fieldRaw of parts) {
    const desc = fieldRaw.startsWith("-");
    const asc = fieldRaw.startsWith("+");
    const fieldName = desc || asc ? fieldRaw.slice(1) : fieldRaw;
    if (allowedFields.includes(fieldName)) {
      sortObj[fieldName] = desc ? -1 : 1;
    }
  }

  if (Object.keys(sortObj).length === 0) {
    const fbDesc = fallback.startsWith("-");
    const fbField = fbDesc ? fallback.slice(1) : fallback;
    sortObj[allowedFields.includes(fbField) ? fbField : "createdAt"] = fbDesc
      ? -1
      : 1;
  }

  return sortObj;
}

export function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  err.code = "NOT_FOUND";
  next(err);
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = Number(err?.statusCode || err?.status) || 500;
  let code = err?.code || "INTERNAL_ERROR";
  let message = err?.message || "Something went wrong.";
  let errors = null;

  if (err?.name === "ValidationError" && err?.errors) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Invalid input data.";
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err?.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = `Invalid ${err.path || "identifier"} format.`;
  } else if (err?.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_ENTRY";
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length
      ? `Duplicate value for: ${fields.join(", ")}.`
      : "Duplicate record already exists.";
  } else if (
    err?.name === "JsonWebTokenError" ||
    err?.name === "TokenExpiredError"
  ) {
    statusCode = 401;
    code = "AUTH_TOKEN_ERROR";
    message = "Invalid or expired authentication token.";
  } else if (message === "Origin not allowed by CORS") {
    statusCode = 403;
    code = "CORS_FORBIDDEN";
  }

  if (statusCode >= 500) {
    console.error(
      `[Error ${statusCode}] ${req.method} ${req.originalUrl}:`,
      err?.message || err
    );
  }

  const response = {
    success: false,
    message,
    code,
  };

  if (errors) {
    response.errors = errors;
  }

  if (process.env.NODE_ENV !== "production" && err?.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}