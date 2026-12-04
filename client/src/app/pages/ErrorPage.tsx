import { ArrowLeft, Home, Radar } from "lucide-react";
import {
  isRouteErrorResponse,
  Link,
  useNavigate,
  useRouteError,
} from "react-router";
import { buttonVariants } from "@/shared/components/ui/button-variants.js";
import CryptidBackground from "@/shared/components/CryptidBackground.js";

const ErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  const isNotFound =
    !error || (isRouteErrorResponse(error) && error.status === 404);
  const status = isRouteErrorResponse(error)
    ? error.status
    : isNotFound
      ? 404
      : null;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8 sm:px-6">
      <CryptidBackground />
      <section className="relative z-10 w-full max-w-xl rounded-3xl border border-border bg-card/90 px-6 py-9 text-center shadow-[0_24px_70px_rgb(0_0_0/0.55)] backdrop-blur-sm sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="relative mx-auto mb-7 grid size-24 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary-light before:absolute before:inset-2 before:rounded-full before:border before:border-primary/20 after:absolute after:inset-[-9px] after:rounded-full after:border after:border-dashed after:border-border"
        >
          <Radar className="size-11" strokeWidth={1.5} />
        </div>

        <p className="font-display text-sm tracking-[0.22em] text-primary-light">
          CRYPTID CORNER
        </p>
        <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-muted-foreground">
          {status ? `SIGNAL LOST · ${status}` : "SIGNAL LOST"}
        </p>

        <h1 className="mt-4 font-display text-4xl leading-tight tracking-wide text-foreground sm:text-5xl">
          {isNotFound ? "The trail ends here." : "Something went off the trail."}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
          {isNotFound
            ? "We couldn't find that page. The community is still right where you left it."
            : "Something unexpected interrupted the search. Let's get you back to familiar ground."}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className={buttonVariants({
              size: "lg",
              className:
                "btn-glow h-11 gap-2 rounded-xl px-5 font-display tracking-wider",
            })}
          >
            <Home aria-hidden="true" />
            Return home
          </Link>
          {window.history.length > 1 && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-11 gap-2 rounded-xl border-border bg-background/50 px-5 text-foreground hover:bg-secondary",
              })}
            >
              <ArrowLeft aria-hidden="true" />
              Go back
            </button>
          )}
        </div>
      </section>
    </main>
  );
};

export { ErrorPage };
