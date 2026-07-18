import { homeContent } from "@/content/home";

export function PauseProtocol() {
  return (
    <ol className="pause-grid" aria-label="The three-step pause protocol">
      {homeContent.pausePrompts.map((prompt, index) => (
        <li className="pause-step" key={prompt}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <p>{prompt}</p>
        </li>
      ))}
    </ol>
  );
}
