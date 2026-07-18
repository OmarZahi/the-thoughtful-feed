const tokens = ["01", "?", "NOTICE", "◎", "CHOOSE", "!", "04"] as const;
const tones = ["paper", "yellow", "paper", "mint", "paper", "coral", "paper"] as const;

export function SignalProcession() {
  return (
    <div className="signal-procession" aria-label="Notice, question, and choose">
      <div className="site-shell signal-procession__inner">
        {tokens.map((token, index) => (
          <span className="signal-procession__token" data-tone={tones[index]} key={`${token}-${index}`}>
            {token}
          </span>
        ))}
      </div>
    </div>
  );
}
