import type { ReactNode } from "react";
import type { SignalTone } from "@/content/types";
import { SectionHeading } from "@/components/section-heading";

type SpatialBandProps = {
  id: string;
  index: string;
  title: string;
  body?: string;
  tone?: SignalTone;
  children: ReactNode;
};

export function SpatialBand({ id, index, title, body, tone, children }: SpatialBandProps) {
  return (
    <section id={id} className="spatial-band" data-tone={tone} aria-label={title}>
      <div className="site-shell">
        <SectionHeading index={index} title={title} body={body} tone={tone} />
        {children}
      </div>
    </section>
  );
}
