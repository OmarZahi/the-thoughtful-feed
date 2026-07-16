"use client";

import { useRef, useState } from "react";
import { homeContent } from "../../content/home";
import type { GradeBand } from "../../content/types";

export function CurriculumConstellation() {
  const [gradeBand, setGradeBand] = useState<GradeBand>("4–5");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activateTab = (index: number) => {
    const band = homeContent.gradeBands[index];
    if (!band) return;
    setGradeBand(band);
    tabRefs.current[index]?.focus();
  };

  return (
    <section className="curriculum-constellation" aria-labelledby="constellation-title">
      <div className="constellation-orbit" aria-hidden="true" />
      <div className="site-shell curriculum-constellation__inner">
        <div className="curriculum-constellation__heading">
          <div>
            <p className="eyebrow">A curriculum that grows with students</p>
            <h2 id="constellation-title">Four capacities. One connected life online.</h2>
          </div>
          <div
            className="grade-switcher"
            role="tablist"
            aria-label="Curriculum grade band"
          >
            {homeContent.gradeBands.map((band, index) => (
              <button
                key={band}
                id={`grade-${band}`}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                aria-selected={gradeBand === band}
                aria-controls="grade-panel"
                tabIndex={gradeBand === band ? 0 : -1}
                onClick={() => setGradeBand(band)}
                onKeyDown={(event) => {
                  let nextIndex: number | null = null;
                  if (event.key === "ArrowLeft") {
                    nextIndex =
                      (index - 1 + homeContent.gradeBands.length) %
                      homeContent.gradeBands.length;
                  } else if (event.key === "ArrowRight") {
                    nextIndex = (index + 1) % homeContent.gradeBands.length;
                  } else if (event.key === "Home") {
                    nextIndex = 0;
                  } else if (event.key === "End") {
                    nextIndex = homeContent.gradeBands.length - 1;
                  }
                  if (nextIndex === null) return;
                  event.preventDefault();
                  activateTab(nextIndex);
                }}
              >
                Grades {band}
              </button>
            ))}
          </div>
        </div>

        <div
          className="constellation-grid"
          id="grade-panel"
          role="tabpanel"
          aria-labelledby={`grade-${gradeBand}`}
        >
          {homeContent.capabilities.map((capability, index) => (
            <article
              key={capability.id}
              className="constellation-node"
              data-pathway={capability.id}
              data-active-grade={gradeBand}
            >
              <span>0{index + 1}</span>
              <div className="constellation-node__dot" aria-hidden="true" />
              <h3>{capability.title}</h3>
              <p>{capability.summary}</p>
              <strong key={gradeBand}>{capability.examples[gradeBand]}</strong>
            </article>
          ))}
        </div>

        <div className="curriculum-constellation__footer">
          <p>
            Built as a blended model: classroom lessons, facilitated workshops,
            discussion tools, and practical take-home reflection.
          </p>
          <a className="button button--light" href="/curriculum">
            Explore the full curriculum <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
