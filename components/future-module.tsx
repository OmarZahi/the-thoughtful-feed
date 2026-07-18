import { Badge } from "@/components/ui/badge";
import type { SignalTone, StatusKind } from "@/content/types";

type FutureStatusKind = Extract<StatusKind, "forming" | "coming-soon" | "in-development">;

const statusLabels: Record<FutureStatusKind, string> = {
  "in-development": "In development",
  forming: "Forming",
  "coming-soon": "Coming soon",
};

type FutureModuleProps = {
  title: string;
  description: string;
  statusKind?: FutureStatusKind;
  tone?: SignalTone;
};

export function FutureModule({
  title,
  description,
  statusKind = "in-development",
  tone = "paper",
}: FutureModuleProps) {
  return (
    <article className="status-item" data-status-kind={statusKind} data-tone={tone}>
      <Badge variant="outline">{statusLabels[statusKind]}</Badge>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
