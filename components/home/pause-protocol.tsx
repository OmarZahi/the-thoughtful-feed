import { homeContent } from "@/content/home";

export function PauseProtocol() {
  const tones = ["coral", "violet", "yellow"] as const;
  const labels = ["Notice", "Question", "Choose"] as const;

  return (
    <ol className="pause-grid" aria-label="The three-step pause protocol">
      {homeContent.pausePrompts.map((prompt, index) => (
        <li className="pause-step" data-pause-step data-tone={tones[index]} key={prompt}>
          <span className="pause-step__index">{String(index + 1).padStart(2, "0")}</span>
          <p>
            <span className="pause-step__label">{labels[index]}</span>
            <strong>{prompt}</strong>
          </p>
        </li>
      ))}
    </ol>
  );
}
