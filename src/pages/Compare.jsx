
import CompareVersions from '../CompareVersions';

function Compare() {
  return (
    <div className="compare-page">
      <h2>Compare CAD Versions</h2>

      <p>
        Compare two CAD models and identify design changes.
      </p>

      <CompareVersions />
    </div>
  );
}

export default Compare;
