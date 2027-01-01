
import './VersionHistory.css';

function VersionHistory() {
  const versions = [
    {
      version: 'V1',
      name: 'Original CAD Model',
      date: 'Initial Version',
      status: 'Original'
    },
    {
      version: 'V2',
      name: 'Modified CAD Model',
      date: 'Latest Version',
      status: 'Modified'
    }
  ];

  return (
    <section className="version-history" id="history">
      <h2>Version History</h2>
      <p className="history-subtitle">
        Track your CAD model versions
      </p>

      <div className="version-list">
        {versions.map((item) => (
          <div className="version-card" key={item.version}>
            <div className="version-icon">
              {item.version}
            </div>

            <div className="version-details">
              <h3>{item.name}</h3>
              <p>{item.date}</p>
            </div>

            <span className={`version-status ${item.status.toLowerCase()}`}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default VersionHistory;
