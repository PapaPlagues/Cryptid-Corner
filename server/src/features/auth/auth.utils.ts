import jwt from "jsonwebtoken";
import type { User } from "../../db/generated/prisma/client.js";
import type { Response } from "express";

export const createToken = (user: User) => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined");
  }

  const options = { expiresIn: 60 * 60 * 24 }; // 24 hours

  return jwt.sign({ id: user.id, username: user.username }, jwtSecret, options);
};

export const getAuthCookieOptions = () => {
  const secure = process.env.NODE_ENV === "production";
  const setting = process.env.COOKIE_SAME_SITE;
  let sameSite: "lax" | "strict" | "none";

  if (!setting || setting === "lax") {
    sameSite = "lax";
  } else if (setting === "strict" || setting === "none") {
    sameSite = setting;
  } else {
    throw new Error("COOKIE_SAME_SITE must be lax, strict, or none.");
  }

  if (sameSite === "none" && !secure) {
    throw new Error("COOKIE_SAME_SITE=none requires NODE_ENV=production.");
  }

  return {
    httpOnly: true,
    secure,
    sameSite,
  };
};

export const setAuthCookie = (res: Response, token: string) => {
  res.cookie("token", token, {
    ...getAuthCookieOptions(),
    maxAge: 24 * 60 * 60 * 1000,
  });
};
