import { Input } from "@/shared/components/ui/input.js";
import { Image } from "lucide-react";
import { useContext, useState } from "react";
import type { FormEvent } from "react";
import { usePostStore } from "@/features/posts/stores/posts.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const CreatePost = () => {
  const [content, setContent] = useState("");
  const createNewPost = usePostStore((state) => state.createPost);
  const { toastTemp } = useContext(ToastContext);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const postContent = content.trim();
    if (!postContent) return;

    try {
      await createNewPost({ content: postContent });
      setContent("");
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
        placeholder="Share a sighting or story..."
        maxLength={100}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="field text-sm"
      />

      <div className="flex items-center justify-between">
        <button type="button" aria-label="Add an image">
          <Image size={25} color="#e6a04b" />
        </button>

        <div className="flex items-center gap-3">
          <p>{content.length}/100</p>

          <button
            type="submit"
            disabled={!content.trim()}
            className="btn-glow rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post
          </button>
        </div>
      </div>
    </form>
  );
};

export { CreatePost };
