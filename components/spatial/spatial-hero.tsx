import Link from "next/link";
import type { SpatialScene } from "@/content/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OrbitField } from "./orbit-field";

type SpatialHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  status?: string;
  scene: SpatialScene;
  actions?: readonly { label: string; href: string; variant?: "primary" | "secondary" }[];
};

export function SpatialHero({ eyebrow, title, body, status, scene, actions }: SpatialHeroProps) {
  return (
    <header className="spatial-hero">
      <div className="site-shell spatial-hero__grid">
        <div className="spatial-hero__copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="spatial-hero__body">{body}</p>
          {status ? <p className="spatial-hero__status">{status}</p> : null}
          {actions?.length ? (
            <div className="spatial-hero__actions">
              {actions.map((action) => (
                <Link
                  className={cn(
                    buttonVariants({ variant: action.variant === "secondary" ? "outline" : "default", size: "lg" }),
                  )}
                  href={action.href}
                  key={action.href}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
        <OrbitField className="spatial-hero__field" scene={scene} />
      </div>
    </header>
  );
}
