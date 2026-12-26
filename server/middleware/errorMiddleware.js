export function errorHandler(err, _req, res, _next) {
  const rawMessage = String(err?.message || "");
  const isMongoConnErr =
    err?.name === "MongooseServerSelectionError" ||
    err?.name === "MongoNetworkError" ||
    /tlsv1 alert|ECONNREFUSED|IP whitelist|Could not connect to any servers/i.test(rawMessage);

  const status = isMongoConnErr
    ? 503
    : err.status || (err.name === "ValidationError" ? 400 : 500);

  const message =
    err.code === 11000
      ? "A duplicate record already exists."
      : isMongoConnErr
      ? "Cannot reach MongoDB Atlas. Your current network/IP may not be whitelisted in MongoDB Atlas Network Access."
      : err.message || "Unexpected server error";

  if (status >= 500) {
    console.error("[API Error]", err);
  }

  res.status(status).json({ message });
}
