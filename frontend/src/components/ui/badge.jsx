import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils.js";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4",
  {
    variants: {
      variant: {
        neutral: "border-zinc-800 bg-zinc-800/60 text-zinc-400",
        indigo: "border-indigo-500/20 bg-indigo-500/10 text-indigo-400",
        success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
        danger: "border-red-500/20 bg-red-500/10 text-red-400",
        warning: "border-amber-500/20 bg-amber-500/10 text-amber-400",
        outline: "border-zinc-700 text-zinc-300",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
