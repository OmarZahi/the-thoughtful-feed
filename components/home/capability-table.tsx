import { homeContent } from "@/content/home";

export function CapabilityTable() {
  return (
    <div className="table-scroll" tabIndex={0} aria-label="Curriculum capabilities by grade band">
      <table className="capability-table">
        <thead>
          <tr>
            <th scope="col">Capability</th>
            {homeContent.gradeBands.map((band) => (
              <th scope="col" key={band}>
                Grades {band}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {homeContent.capabilities.map((capability) => (
            <tr key={capability.id}>
              <th scope="row">
                {capability.title}
                <small>{capability.summary}</small>
              </th>
              {homeContent.gradeBands.map((band) => (
                <td key={band}>{capability.examples[band]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
