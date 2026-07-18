import { Badge } from "@/components/ui/badge";
import type { StatusKind } from "@/content/types";

type FutureModuleProps = {
  title: string;
  description: string;
  status?: string;
  statusKind?: StatusKind;
};

export function FutureModule({
  title,
  description,
  status = "In development",
  statusKind = "in-development",
}: FutureModuleProps) {
  return (
    <article className="status-item" data-status-kind={statusKind}>
      <Badge variant="outline">{status}</Badge>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
