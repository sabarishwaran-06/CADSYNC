
import { Link } from 'react-router-dom';

function Dashboard({ annotationCount = 0 }) {
  const activities = [
    {
      title: "CAD Model Uploaded",
      description: "A new model was uploaded to the CADSYNC workspace.",
      time: "Today",
      status: "Completed",
    },
    {
      title: "Version Comparison",
      description: "V1 and V2 model comparison is available for review.",
      time: "Today",
      status: "In Review",
    },
    {
      title: "Design Review",
      description: "Review the design annotations and pending comments.",
      time: "Yesterday",
      status: "Pending",
    },
  ];

  const stats = [
    {
      title: "CAD Projects",
      value: "01",
      description: "Active workspace projects",
      icon: "▦",
      link: "/projects",
    },
    {
      title: "3D Models",
      value: "02",
      description: "Models available in workspace",
      icon: "◇",
      link: "/viewer",
    },
    {
      title: "Annotations",
      value: annotationCount,
      description: "Recorded design comments",
      icon: "✎",
      link: "/annotations",
    },
    {
      title: "Team Members",
      value: "03",
      description: "People in the project team",
      icon: "♧",
      link: "/team",
    },
  ];

  return (
    <div className="dashboard-page">

      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">WORKSPACE OVERVIEW</p>
          <h2>Welcome to CADSYNC</h2>
          <p>
            Manage your 3D CAD projects, track design changes,
            collaborate with your team and monitor review progress
            from one centralized workspace.
          </p>
        </div>

        <div className="welcome-status">
          <span className="status-dot"></span>
          Workspace Active
        </div>
      </section>

      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <h2>Workspace Overview</h2>
            <p>Key performance indicators of your CAD workspace.</p>
          </div>

          <span className="period-label">Current Overview</span>
        </div>

        <div className="dashboard-stats">

          {stats.map((stat) => (
            <Link
              to={stat.link}
              className="dashboard-stat-card dashboard-stat-link"
              key={stat.title}
            >
              <div className="stat-top">
                <span>{stat.title}</span>
                <span className="stat-icon">{stat.icon}</span>
              </div>

              <h3>{String(stat.value).padStart(2, '0')}</h3>

              <p>{stat.description}</p>

              <span className="stat-open-link">
                View Details →
              </span>
            </Link>
          ))}

        </div>
      </section>

      <section className="dashboard-lower-grid">

        <div className="dashboard-panel">

          <div className="panel-heading">
            <div>
              <h2>Project Progress</h2>
              <p>Current project development status.</p>
            </div>

            <span className="progress-percent">75%</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill"></div>
          </div>

          <div className="progress-details">
            <span>Project completion</span>
            <strong>75%</strong>
          </div>

          <div className="progress-milestones">

            <div>
              <span className="milestone-check">✓</span>
              <span>Model Upload</span>
              <strong>Completed</strong>
            </div>

            <div>
              <span className="milestone-check">✓</span>
              <span>3D Visualization</span>
              <strong>Completed</strong>
            </div>

            <div>
              <span className="milestone-pending">○</span>
              <span>Version Review</span>
              <strong>In Progress</strong>
            </div>

            <div>
              <span className="milestone-pending">○</span>
              <span>Final Approval</span>
              <strong>Pending</strong>
            </div>

          </div>
        </div>

        <div className="dashboard-panel">

          <div className="panel-heading">
            <div>
              <h2>Project Information</h2>
              <p>Current workspace details.</p>
            </div>
          </div>

          <div className="project-info-list">

            <div>
              <span>Project Name</span>
              <strong>CADSYNC</strong>
            </div>

            <div>
              <span>Project Category</span>
              <strong>3D CAD Collaboration</strong>
            </div>

            <div>
              <span>Current Version</span>
              <strong>V2</strong>
            </div>

            <div>
              <span>Project Status</span>
              <strong className="active-text">Active</strong>
            </div>

            <div>
              <span>Team Size</span>
              <strong>3 Members</strong>
            </div>

          </div>
        </div>

      </section>

      <section className="dashboard-panel activity-panel">

        <div className="panel-heading">
          <div>
            <h2>Recent Workspace Activities</h2>
            <p>Latest project events and review updates.</p>
          </div>

          <span className="activity-count">
            03 Activities
          </span>
        </div>

        <div className="activity-list">

          {activities.map((activity, index) => (
            <div className="activity-item" key={index}>

              <div className="activity-marker">
                {index + 1}
              </div>

              <div className="activity-content">
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </div>

              <div className="activity-meta">

                <span
                  className={`activity-status status-${activity.status.toLowerCase().replace(" ", "-")}`}
                >
                  {activity.status}
                </span>

                <small>{activity.time}</small>

              </div>

            </div>
          ))}

        </div>
      </section>

    </div>
  );
}

export default Dashboard;
