import type { SignalTone } from "@/content/types";

type SectionHeadingProps = {
  index: string;
  title: string;
  body?: string;
  tone?: SignalTone;
};

export function SectionHeading({ index, title, body, tone }: SectionHeadingProps) {
  return (
    <div className="section-heading" data-tone={tone}>
      <p className="section-heading__index">{index}</p>
      <div className="section-heading__copy">
        <h2>{title}</h2>
        {body ? <p>{body}</p> : null}
      </div>
    </div>
  );
}
