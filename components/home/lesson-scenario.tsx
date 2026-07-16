"use client";

import { useState } from "react";
import { homeContent } from "../../content/home";
import { useNeuralExperience } from "./neural-experience";

export function LessonScenario() {
  const [choiceId, setChoiceId] = useState<string | null>(null);
  const neural = useNeuralExperience();
  const selected = homeContent.lesson.choices.find((choice) => choice.id === choiceId);
  const choose = (choiceId: string) => {
    setChoiceId(choiceId);
    neural.setChoice(choiceId === "pause" ? "thoughtful" : "reactive");
  };

  return (
    <section className="lesson-lab" aria-labelledby="lesson-lab-title">
      <div className="site-shell">
        <div className="lesson-lab__heading">
          <div>
            <p className="eyebrow eyebrow--dark">Try a lesson moment</p>
            <h2 id="lesson-lab-title">Practice the pause before it matters.</h2>
          </div>
          <p>
            Students do not just hear rules. They work through recognizable moments,
            discuss tradeoffs, and rehearse choices together.
          </p>
        </div>

        <div className="lesson-lab__stage">
          <article className="scenario-card">
            <div className="scenario-card__top">
              <span className="scenario-avatar">TF</span>
              <span>
                <strong>Group chat</strong>
                <small>Right now</small>
              </span>
              <i>•••</i>
            </div>
            <div className="synaptic-fork" aria-hidden="true">
              <i />
              <span />
              <span />
            </div>
            <p>{homeContent.lesson.scenario}</p>
            <div className="scenario-card__pulse" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </article>

          <div className="lesson-choices">
            <p className="lesson-choices__label">Choose a first move</p>
            {homeContent.lesson.choices.map((choice, index) => (
              <button
                key={choice.id}
                type="button"
                className="lesson-choice"
                aria-label={choice.label}
                data-selected={choice.id === choiceId}
                onClick={() => choose(choice.id)}
              >
                <span>0{index + 1}</span>
                {choice.label}
                <i aria-hidden="true">↗</i>
              </button>
            ))}
            <div className="lesson-feedback" aria-live="polite">
              {selected ? (
                <>
                  <span>What this choice reveals</span>
                  <h3>{selected.title}</h3>
                  <p>{selected.feedback}</p>
                </>
              ) : (
                <p>Select an option to see how the conversation could continue.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
