"use client";

import { useState } from "react";
import { homeContent } from "../../content/home";

type PauseExperienceProps = {
  onPauseChange?: (paused: boolean) => void;
};

export function PauseExperience({ onPauseChange }: PauseExperienceProps) {
  const [paused, setPaused] = useState(false);

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    onPauseChange?.(next);
  };

  return (
    <div className="pause-experience" data-paused={paused}>
      <div className="pause-experience__feed" aria-hidden="true">
        <span>3 new notifications</span>
        <span>Watch before it disappears</span>
        <span>Everyone is talking about this</span>
        <span>You might also like</span>
      </div>
      <button
        className="pause-control"
        type="button"
        aria-label="Pause the feed"
        aria-pressed={paused}
        onClick={toggle}
      >
        <span className="pause-control__icon" aria-hidden="true">
          {paused ? "▶" : "Ⅱ"}
        </span>
        <span>{paused ? "Choose what comes next" : "Pause the feed"}</span>
      </button>
      <div className="pause-prompts" aria-live="polite">
        {paused ? (
          homeContent.pausePrompts.map((prompt, index) => (
            <p key={prompt} style={{ "--prompt-index": index } as React.CSSProperties}>
              <span>0{index + 1}</span>
              {prompt}
            </p>
          ))
        ) : (
          <p className="pause-prompts__hint">One small pause can interrupt the pressure.</p>
        )}
      </div>
    </div>
  );
}
