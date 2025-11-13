"use client";

import { Loader2 } from "lucide-react";
import clsx from "clsx";

type LoaderProps = {
  label?: string;
  className?: string;
  inline?: boolean;
};

export function Loader({ label, className, inline = false }: LoaderProps) {
  const Wrapper = inline ? "span" : "div";

  return (
    <Wrapper
      className={clsx(
        "flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400",
        inline ? "" : "justify-center py-6",
        className
      )}
    >
      <Loader2 className="size-5 animate-spin text-sky-600 dark:text-sky-400" />
      {label && <span>{label}</span>}
    </Wrapper>
  );
}
