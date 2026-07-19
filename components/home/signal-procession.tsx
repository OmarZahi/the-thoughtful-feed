const steps = [
  { index: "01", label: "Notice", prompt: "What am I feeling?", tone: "yellow" },
  { index: "02", label: "Question", prompt: "What is influencing me?", tone: "coral" },
  { index: "03", label: "Choose", prompt: "What do I want to do next?", tone: "mint" },
] as const;

export function SignalProcession() {
  return (
    <nav className="signal-procession" aria-label="How the pause works">
      <ol className="site-shell signal-procession__inner" aria-label="Attention pathway">
        {steps.map((step) => (
          <li
            className="signal-procession__step"
            data-signal-step
            key={step.label}
          >
            <span className="signal-procession__index" data-tone={step.tone}>{step.index}</span>
            <strong>{step.label}</strong>
            <span>{step.prompt}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
