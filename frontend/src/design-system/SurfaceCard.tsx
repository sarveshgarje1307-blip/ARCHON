import type { ReactNode } from "react";

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
  as?: "section" | "article" | "div";
  "aria-label"?: string;
  "aria-busy"?: boolean;
}

export function SurfaceCard({
  children,
  className = "",
  as: Tag = "section",
  ...rest
}: SurfaceCardProps) {
  return (
    <Tag
      {...rest}
      className={`rounded-2xl border border-[var(--archon-border)] bg-[var(--archon-surface)] shadow-[var(--archon-shadow-card)] transition-colors ${className}`}
    >
      {children}
    </Tag>
  );
}
