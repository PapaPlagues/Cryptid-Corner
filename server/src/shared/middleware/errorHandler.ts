import type { Request, Response, NextFunction } from "express";

type HttpError = Error & {
  status?: number;
};

const errorHandler = (
  error: HttpError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (error.status) {
    return res.status(error.status).json({
      ...error,
      name: error.name,
      message: error.message,
    });
  }

  return res.status(500).json(error);
};

const error404Handler = (req: Request, res: Response, next: NextFunction) => {
  const error: HttpError = new Error("404 page not found");
  error.status = 404;
  next(error);
};

export { errorHandler, error404Handler };
