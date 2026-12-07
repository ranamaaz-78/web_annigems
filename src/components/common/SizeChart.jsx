import { SIZE_CHART, SIZE_GUIDE_STEPS } from '../../data/configurator';

// How to measure + the US size chart (both from GET /configurator). Used by Design Your Ring and ring pages.
export default function SizeChart() {
  return (
    <div className="size-chart">
      {SIZE_GUIDE_STEPS.length > 0 && (
        <ol>
          {SIZE_GUIDE_STEPS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      )}
      {SIZE_CHART.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>US size</th>
              <th>Diameter</th>
              <th>Circumference</th>
            </tr>
          </thead>
          <tbody>
            {SIZE_CHART.map((row) => (
              <tr key={row.us}>
                <td>{row.us}</td>
                <td>{row.diameter}</td>
                <td>{row.circumference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
