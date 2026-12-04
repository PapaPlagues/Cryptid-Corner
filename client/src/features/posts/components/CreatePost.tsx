import { Input } from "@/shared/components/ui/input.js";
import { Image, X } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { usePostStore } from "@/features/posts/stores/posts.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const CreatePost = () => {
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const createNewPost = usePostStore((state) => state.createPost);
  const isCreatingPost = usePostStore((state) => state.isCreatingPost);
  const { toastTemp } = useContext(ToastContext);

  useEffect(() => {
    if (!selectedImage) return;
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    if (file.size > 250 * 1024) {
      void toastTemp("Images must be 250 KB or less.", true);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      void toastTemp("Choose a JPEG, PNG, GIF, or WebP image.", true);
      return;
    }

    setSelectedImage({
      file,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const postContent = content.trim();
    if (!postContent || isCreatingPost) return;

    try {
      await createNewPost({
        content: postContent,
        ...(selectedImage && { media: selectedImage.file }),
      });
      setContent("");
      setSelectedImage(null);
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to create post.",
        true,
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="composer flex flex-col gap-3">
      <Input
        placeholder="What's on your mind, fellow cryptid enthusiast?"
        maxLength={100}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="field text-sm"
      />

      {selectedImage && (
        <div className="relative w-fit max-w-full">
          <img
            src={selectedImage.previewUrl}
            alt="Selected post image preview"
            className="max-h-64 max-w-full rounded-lg border border-border object-contain"
          />
          <button
            type="button"
            aria-label="Remove selected image"
            onClick={() => setSelectedImage(null)}
            className="absolute right-2 top-2 rounded-full bg-background/90 p-1 text-text-primary hover:bg-background"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Input
          id="post-media"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="sr-only"
          disabled={isCreatingPost}
          onChange={(event) => {
            handleImageChange(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <label
          htmlFor="post-media"
          className={`cursor-pointer rounded-md p-1 text-accent hover:bg-secondary focus-within:ring-2 focus-within:ring-ring ${
            isCreatingPost ? "pointer-events-none opacity-50" : ""
          }`}
          aria-label="Add an image"
          title="Add an image"
        >
          <Image size={25} color="#e6a04b" />
        </label>

        <div className="flex items-center gap-3">
          <p>{content.length}/100</p>

          <button
            type="submit"
            disabled={!content.trim() || isCreatingPost}
            className="btn-glow rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreatingPost ? "Posting..." : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
};

export { CreatePost };
