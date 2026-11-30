import multer from "multer";
import type { Request } from "express";
import type { FileFilterCallback } from "multer";

const storage = multer.memoryStorage();
const allowedMimeTypes = [
  "image/jpg",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

const imageFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  allowedMimeTypes.includes(file.mimetype) ? cb(null, true) : cb(null, false);
};

// 250kb limit
const retrieveImageMulter = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 1024 * 250,
  },
});

const retrieveAvatar = retrieveImageMulter.single("avatar");
const retrieveMedia = retrieveImageMulter.single("media");

export { allowedMimeTypes, retrieveAvatar, retrieveMedia };
