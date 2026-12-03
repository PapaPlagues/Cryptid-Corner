import { createClient } from "@supabase/supabase-js";
import { SupabaseError } from "#shared/errors/SupabaseError.js";
import { ValidationError } from "#shared/errors/ValidationErrors.js";
import {
  MAX_IMAGE_SIZE_BYTES,
  validateImageBuffer,
} from "#shared/media/imageValidation.js";

const AVATAR_BUCKET = "avatars";
const POSTS_BUCKET = "posts";
const MESSAGE_MEDIA_BUCKET = "messages";
const buckets = [
  { id: AVATAR_BUCKET, public: true },
  { id: POSTS_BUCKET, public: true },
  { id: MESSAGE_MEDIA_BUCKET, public: false },
];
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("SUPABASE_URL and SUPABASE_KEY must be configured.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

const getPublicUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

const getPostMediaFolder = (userId: string, postId: string): string => {
  return `user-${userId}/post-${postId}`;
};

const emptyFolder = async (
  bucket: string,
  folder: string,
  keepPath: string,
): Promise<void> => {
  const { data, error } = await supabase.storage.from(bucket).list(folder);
  if (error) throw new SupabaseError("Unable to list stored images");
  if (!data || data.length === 0) return;

  const filePaths = data
    .map((file) => `${folder}/${file.name}`)
    .filter((path) => path !== keepPath);
  if (filePaths.length === 0) return;

  const { error: removeError } = await supabase.storage
    .from(bucket)
    .remove(filePaths);
  if (removeError) {
    throw new SupabaseError("Unable to replace stored images");
  }
};

const uploadFile = async (
  folderPath: string,
  file: Express.Multer.File,
  bucket: string,
): Promise<string> => {
  const mimeType = await validateImageBuffer(file.buffer);
  const extension = mimeType.split("/")[1];
  const timestamp = Date.now();
  const path = `${folderPath}/${timestamp}.${extension}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file.buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: true,
    });

  if (error) throw new SupabaseError("Unable to upload image");

  try {
    await emptyFolder(bucket, folderPath, path);
  } catch (cleanupError) {
    const { error: removeError } = await supabase.storage
      .from(bucket)
      .remove([path]);
    if (removeError) {
      console.error("Unable to remove image after storage cleanup failed", removeError);
    }
    throw cleanupError;
  }

  return getPublicUrl(bucket, path);
};

// Uploads image to the avatars bucket, then gives me a publicurl for prisma
const uploadAvatar = async (
  userId: string,
  file: Express.Multer.File,
): Promise<string> => {
  const folderPath = `user-${userId}`;
  return uploadFile(folderPath, file, AVATAR_BUCKET);
};

const uploadPostMedia = async (
  userId: string,
  postId: string,
  file: Express.Multer.File,
): Promise<string> => {
  try {
    const folderPath = getPostMediaFolder(userId, postId);
    const fileUrl = await uploadFile(folderPath, file, POSTS_BUCKET);
    return fileUrl;
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    console.error("Unable to upload post media", error);
    throw new SupabaseError("Unable to upload post media");
  }
};

const deletePostMedia = async (
  userId: string,
  postId: string,
): Promise<void> => {
  try {
    // fetch file names to delete
    const folderPath = getPostMediaFolder(userId, postId);
    const { data: fileList, error: listError } = await supabase.storage
      .from(POSTS_BUCKET)
      .list(folderPath);
    if (listError || !fileList) {
      throw new SupabaseError("Unable to list post media");
    }
    const filesToRemove = fileList.map((file) => `${folderPath}/${file.name}`);
    if (filesToRemove.length === 0) return;
    // delete files
    const { error: deleteError } = await supabase.storage
      .from(POSTS_BUCKET)
      .remove(filesToRemove);
    if (deleteError) throw new SupabaseError("Error deleting post media");
  } catch (error) {
    console.error("Unable to delete post media", error);
    throw new SupabaseError("Unable to delete post media");
  }
};

const uploadMessageMedia = async (
  chatId: string,
  messageId: string,
  buffer: Buffer,
): Promise<string> => {
  const mimeType = await validateImageBuffer(buffer);
  const extension = mimeType.split("/")[1];
  const path = `chat-${chatId}/message-${messageId}.${extension}`;
  const { error } = await supabase.storage
    .from(MESSAGE_MEDIA_BUCKET)
    .upload(path, buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    try {
      const { error: cleanupError } = await supabase.storage
        .from(MESSAGE_MEDIA_BUCKET)
        .remove([path]);
      if (cleanupError) {
        console.error(
          "Unable to clean up failed message image upload",
          cleanupError,
        );
      }
    } catch (cleanupError) {
      console.error(
        "Unable to clean up failed message image upload",
        cleanupError,
      );
    }
    throw new SupabaseError("Unable to upload message image");
  }
  return path;
};

const getSignedMessageMediaUrl = async (
  path: string | null,
): Promise<string | null> => {
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(MESSAGE_MEDIA_BUCKET)
    .createSignedUrl(path, 60 * 60 * 24);
  if (error) throw new SupabaseError("Unable to create message image link");
  return data.signedUrl;
};

const deleteMessageMedia = async (path: string): Promise<void> => {
  const { error } = await supabase.storage
    .from(MESSAGE_MEDIA_BUCKET)
    .remove([path]);
  if (error) throw new SupabaseError("Unable to delete message image");
};

export {
  buckets,
  MAX_IMAGE_SIZE_BYTES,
  uploadAvatar,
  uploadPostMedia,
  deletePostMedia,
  uploadMessageMedia,
  getSignedMessageMediaUrl,
  deleteMessageMedia,
};
