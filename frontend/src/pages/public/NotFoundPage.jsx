import { SearchX } from "lucide-react";
import { navigate } from "../../lib/router.js";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
        <SearchX size={22} strokeWidth={1.5} />
      </span>
      <h1 className="mt-5 text-lg font-medium tracking-tight text-zinc-100">
        Page not found
      </h1>
      <p className="mt-1 text-sm text-zinc-500">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <button
        onClick={() => navigate("/")}
        className="mt-6 inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
      >
        Back to home
      </button>
    </div>
  );
}
