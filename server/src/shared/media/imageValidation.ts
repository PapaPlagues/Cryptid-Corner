import sharp from "sharp";
import { ValidationError } from "#shared/errors/ValidationErrors.js";

const MAX_IMAGE_SIZE_BYTES = 250 * 1024;
const MAX_IMAGE_PIXELS = 20_000_000;
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

type ImageMimeType = (typeof allowedMimeTypes)[number];
const formatMimeTypes: Record<string, ImageMimeType> = {
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

const getImageMimeType = (buffer: Buffer): ImageMimeType | null => {
  if (
    buffer.length >= 24 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
    buffer.toString("ascii", 12, 16) === "IHDR" &&
    buffer.indexOf("IEND", 16, "ascii") !== -1
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 10 &&
    (buffer.toString("ascii", 0, 6) === "GIF87a" ||
      buffer.toString("ascii", 0, 6) === "GIF89a") &&
    buffer[buffer.length - 1] === 0x3b
  ) {
    return "image/gif";
  }

  if (
    buffer.length >= 16 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP" &&
    buffer.readUInt32LE(4) + 8 <= buffer.length
  ) {
    return "image/webp";
  }

  if (
    buffer.length >= 4 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff &&
    buffer.indexOf(Buffer.from([0xff, 0xd9])) !== -1
  ) {
    return "image/jpeg";
  }

  return null;
};

const validateImageBuffer = async (
  buffer: Buffer,
): Promise<ImageMimeType> => {
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw new ValidationError([
      { msg: "Image must be between 1 byte and 250 KB." },
    ]);
  }

  const mimeType = getImageMimeType(buffer);
  if (!mimeType) {
    throw new ValidationError([
      { msg: "File must contain a supported image format." },
    ]);
  }

  try {
    const { info } = await sharp(buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      pages: 1,
    }).toBuffer({ resolveWithObject: true });

    if (formatMimeTypes[info.format] !== mimeType) {
      throw new ValidationError([
        { msg: "File must contain a supported image format." },
      ]);
    }
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    throw new ValidationError([
      { msg: "File must contain a valid image." },
    ]);
  }

  return mimeType;
};

export {
  MAX_IMAGE_SIZE_BYTES,
  allowedMimeTypes,
  getImageMimeType,
  validateImageBuffer,
};
export type { ImageMimeType };
