"use client";

import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { homeContent } from "@/content/home";

export function LessonScenario() {
  const [choiceId, setChoiceId] = useState("");
  const selected = homeContent.lesson.choices.find((choice) => choice.id === choiceId);

  return (
    <div className="lesson-layout">
      <article className="lesson-stage lesson-stage--attention" data-tone="mint">
        <span className="lesson-stage__orbit" aria-hidden="true" />
        <span className="lesson-stage__coordinate">01 / Classroom signal</span>
        <div className="lesson-signal">
          <span className="lesson-signal__mark" aria-hidden="true">?</span>
          <p className="scenario-panel__prompt">{homeContent.lesson.scenario}</p>
        </div>
        <span className="lesson-stage__arrow" aria-hidden="true">↗</span>
      </article>

      <div className="lesson-control">
        <p className="lesson-control__label" id="lesson-choice-label">
          Choose a first move
        </p>
        <RadioGroup
          aria-labelledby="lesson-choice-label"
          value={choiceId}
          onValueChange={setChoiceId}
        >
          {homeContent.lesson.choices.map((choice, index) => (
            <label className="lesson-option" htmlFor={`lesson-${choice.id}`} key={choice.id}>
              <RadioGroupItem id={`lesson-${choice.id}`} value={choice.id} />
              <span className="rule-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{choice.label}</span>
            </label>
          ))}
        </RadioGroup>
        <div className="lesson-feedback" aria-live="polite">
          {selected ? (
            <>
              <span>What this choice reveals</span>
              <h3>{selected.title}</h3>
              <p>{selected.feedback}</p>
            </>
          ) : (
            <p>Select an option to see how the classroom conversation could continue.</p>
          )}
        </div>
      </div>
    </div>
  );
}
