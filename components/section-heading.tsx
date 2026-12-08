import { InView } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SectionHeading({
  title,
  description,
  align = "left",
  wide = false,
  titleClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  wide?: boolean;
  titleClassName?: string;
}): ReactNode {
  const centered = align === "center";

  return (
    <InView
      className={cn(
        wide ? "max-w-none" : "max-w-2xl",
        centered && "mx-auto flex flex-col items-center text-center"
      )}
    >
      <h2 className={cn("text-foreground leading-[1.05] font-medium tracking-tight text-balance", titleClassName ?? "text-[clamp(30px,4.5vw,52px)]")}>
        {title}
      </h2>
      {description && (
        <p className={cn("text-muted-foreground mt-5 text-base leading-relaxed", wide ? "max-w-none" : "max-w-xl")}>
          {description}
        </p>
      )}
    </InView>
  );
}
