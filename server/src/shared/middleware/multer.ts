import multer from "multer";
import type { Request, RequestHandler } from "express";
import type { FileFilterCallback } from "multer";
import { ValidationError } from "#shared/errors/ValidationErrors.js";
import {
  MAX_IMAGE_SIZE_BYTES,
  allowedMimeTypes,
  validateImageBuffer,
} from "#shared/media/imageValidation.js";

const storage = multer.memoryStorage();

const imageFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  (file.mimetype === "image/jpg" ||
    allowedMimeTypes.some((mimeType) => mimeType === file.mimetype))
    ? cb(null, true)
    : cb(new ValidationError([{ msg: "File must be a supported image type." }]));
};

const retrieveImageMulter = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
  },
});

const createImageUpload = (fieldName: string) => {
  const upload = retrieveImageMulter.single(fieldName);

  const middleware: RequestHandler = (req, res, next) => {
    upload(req, res, async (error) => {
      if (error instanceof multer.MulterError) {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        next(new ValidationError([{ msg: error.message }], status));
        return;
      }

      if (error) {
        next(error);
        return;
      }

      if (req.file) {
        try {
          req.file.mimetype = await validateImageBuffer(req.file.buffer);
        } catch (validationError) {
          next(validationError);
          return;
        }
      }

      next();
    });
  };

  return middleware;
};

const retrieveAvatar = createImageUpload("avatar");
const retrieveMedia = createImageUpload("media");

export { allowedMimeTypes, retrieveAvatar, retrieveMedia };
