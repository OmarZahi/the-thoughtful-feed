type SectionHeadingProps = {
  index: string;
  title: string;
  body?: string;
};

export function SectionHeading({ index, title, body }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <p className="section-heading__index">{index}</p>
      <div className="section-heading__copy">
        <h2>{title}</h2>
        {body ? <p>{body}</p> : null}
      </div>
    </div>
  );
}
