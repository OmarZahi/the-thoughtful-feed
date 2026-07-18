import { homeContent } from "@/content/home";

export function CapabilityTable() {
  const tones = ["yellow", "paper", "mint", "paper"] as const;

  return (
    <ol className="capability-rows" aria-label="Curriculum capabilities">
      {homeContent.capabilities.map((capability, index) => (
        <li className="capability-row" data-tone={tones[index]} key={capability.id}>
          <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
          <h3>{capability.title}</h3>
          <p>{capability.summary}</p>
          <span className="capability-row__arrow" aria-hidden="true">
            ↗
          </span>
        </li>
      ))}
    </ol>
  );
}
