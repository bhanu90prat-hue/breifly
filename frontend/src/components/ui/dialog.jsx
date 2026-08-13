import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils.js";
import { Button } from "./button.jsx";

function Dialog({ open, onOpenChange, children, className }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[12vh]">
      <div
        className="fixed inset-0 bg-zinc-950/70"
        onClick={() => onOpenChange(false)}
      />
      <div className={cn("glass relative w-full max-w-lg", className)} role="dialog">
        {children}
      </div>
    </div>
  );
}

function DialogHeader({ title, description, onClose, className }) {
  return (
    <div className="flex items-start justify-between border-b border-zinc-800 p-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-sm font-medium tracking-tight text-zinc-100">{title}</h2>
        {description && <p className="text-xs text-zinc-500">{description}</p>}
      </div>
      {onClose && (
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
          <X size={16} strokeWidth={1.5} />
        </Button>
      )}
    </div>
  );
}

export { Dialog, DialogHeader };
