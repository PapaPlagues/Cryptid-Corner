import type { RequestHandler } from "express";
import { origin as allowedOrigins } from "../../config/corsOriginList.js";

const checkRequestOrigin: RequestHandler = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }

  const requestOrigin = req.get("origin");
  if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
    res.status(403).json({ error: "Request origin not allowed" });
    return;
  }

  next();
};

export { checkRequestOrigin };
