import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { SignalTone } from "@/content/types";
import { cn } from "@/lib/utils";

type CtaBannerProps = {
  title: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  tone?: SignalTone;
};

export function CtaBanner({
  title,
  body,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  tone = "yellow",
}: CtaBannerProps) {
  return (
    <section className="site-shell cta-banner" data-tone={tone}>
      <div className="cta-banner__copy">
        <p className="eyebrow">Next step</p>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <div className="cta-banner__actions">
        <Link className={buttonVariants({ variant: "default", size: "lg" })} href={primaryHref}>
          {primaryLabel}
        </Link>
        {secondaryLabel && secondaryHref ? (
          <Link
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            href={secondaryHref}
          >
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
