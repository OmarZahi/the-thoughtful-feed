import { Badge } from "@/components/ui/badge";
import type { SignalTone, StatusKind } from "@/content/types";

type FutureModuleProps = {
  title: string;
  description: string;
  status?: string;
  statusKind?: StatusKind;
  tone?: SignalTone;
};

export function FutureModule({
  title,
  description,
  status = "In development",
  statusKind = "in-development",
  tone = "paper",
}: FutureModuleProps) {
  return (
    <article className="status-item" data-status-kind={statusKind} data-tone={tone}>
      <Badge variant="outline">{status}</Badge>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
