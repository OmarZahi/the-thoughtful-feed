import { homeContent } from "@/content/home";

export function CapabilityTable() {
  const tones = ["yellow", "coral", "mint", "violet"] as const;

  return (
    <div className="table-scroll" tabIndex={0} aria-label="Shared capability matrix">
      <table className="capability-table">
        <caption className="sr-only">Four shared capabilities</caption>
        <thead>
          <tr>
            <th scope="col"><span className="coordinate-dot" aria-hidden="true" />Coordinate</th>
            <th scope="col"><span className="coordinate-dot" aria-hidden="true" />Capability</th>
            <th scope="col"><span className="coordinate-dot" aria-hidden="true" />Shared practice</th>
          </tr>
        </thead>
        <tbody>
          {homeContent.capabilities.map((capability, index) => (
            <tr data-capability-row key={capability.id}>
              <td>
                <span className="capability-table__coordinate" data-tone={tones[index]}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </td>
              <th scope="row">{capability.title}</th>
              <td>{capability.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
