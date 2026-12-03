import { createClient } from "@supabase/supabase-js";
import {
  buckets,
  MAX_IMAGE_SIZE_BYTES,
} from "#shared/adapters/supabase.client.js";
import { allowedMimeTypes } from "#shared/media/imageValidation.js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
if (!supabaseUrl || !supabaseKey) {
  throw new Error("SUPABASE_URL and SUPABASE_KEY are required");
}
const supabase = createClient(supabaseUrl, supabaseKey);

const seedSupabaseBuckets = async () => {
  const imageMimeTypes = [...allowedMimeTypes];

  for (const bucket of buckets) {
    const { data, error } = await supabase.storage.getBucket(bucket.id);

    if (error?.statusCode === "404") {
      const { error: createError } = await supabase.storage.createBucket(
        bucket.id,
        {
          public: bucket.public,
          fileSizeLimit: MAX_IMAGE_SIZE_BYTES,
          allowedMimeTypes: imageMimeTypes,
        },
      );
      if (createError) {
        throw new Error(`Unable to create Supabase bucket "${bucket.id}".`);
      }
      console.log(`Created Supabase bucket "${bucket.id}".`);
      continue;
    }

    if (error) {
      throw new Error(`Unable to check Supabase bucket "${bucket.id}".`);
    }
    if (!data) {
      throw new Error(`Supabase bucket "${bucket.id}" was not returned.`);
    }

    const hasAllowedMimeTypes =
      data.allowed_mime_types?.length === imageMimeTypes.length &&
      imageMimeTypes.every((mimeType) =>
        data.allowed_mime_types?.includes(mimeType),
      );
    if (
      data.public !== bucket.public ||
      Number(data.file_size_limit) !== MAX_IMAGE_SIZE_BYTES ||
      !hasAllowedMimeTypes
    ) {
      const { error: updateError } = await supabase.storage.updateBucket(
        bucket.id,
        {
          public: bucket.public,
          fileSizeLimit: MAX_IMAGE_SIZE_BYTES,
          allowedMimeTypes: imageMimeTypes,
        },
      );
      if (updateError) {
        throw new Error(`Unable to update Supabase bucket "${bucket.id}".`);
      }
      console.log(`Updated Supabase bucket "${bucket.id}".`);
    }
  }
};

export { seedSupabaseBuckets };
