type FutureModuleProps = {
  title: string;
  description: string;
  status?: string;
};

export function FutureModule({
  title,
  description,
  status = "In development",
}: FutureModuleProps) {
  return (
    <article className="future-module">
      <span className="status-pill">{status}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="future-module__line" aria-hidden="true" />
    </article>
  );
}
