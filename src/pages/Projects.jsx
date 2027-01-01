
import './Projects.css';

const projectTasks = [
  {
    title: 'Frontend Workspace Setup',
    description: 'React application, routing, sidebar and dashboard configuration.',
    status: 'Completed',
    category: 'Frontend'
  },
  {
    title: '3D CAD Model Viewer',
    description: 'STL, OBJ and GLB model upload with 3D rotation, zoom and pan.',
    status: 'Completed',
    category: '3D Viewer'
  },
  {
    title: 'Version Comparison',
    description: 'Upload two CAD versions and generate a basic geometry difference report.',
    status: 'Completed',
    category: 'Comparison'
  },
  {
    title: 'Annotation Management',
    description: 'Add and manage review comments through the annotation module.',
    status: 'Completed',
    category: 'Review'
  },
  {
    title: 'Version History and Team Pages',
    description: 'Created version history, team member and settings interfaces.',
    status: 'Completed',
    category: 'Management'
  },
  {
    title: 'Advanced Geometry Detection',
    description: 'Improve detection of actual model changes and reduce false differences.',
    status: 'In Progress',
    category: '3D Analysis'
  },
  {
    title: 'Persistent Data Storage',
    description: 'Connect project details, annotations and version records to a database.',
    status: 'Pending',
    category: 'Backend'
  },
  {
    title: 'User Authentication',
    description: 'Implement secure login and Engineer, Manager and Reviewer permissions.',
    status: 'Pending',
    category: 'Security'
  },
  {
    title: 'Real-time Collaboration',
    description: 'Synchronize team comments and review updates between users.',
    status: 'Pending',
    category: 'Collaboration'
  },
  {
    title: 'Approval and Deployment',
    description: 'Complete review workflow, final testing and application deployment.',
    status: 'Pending',
    category: 'Release'
  }
];

function Projects() {
  const completed = projectTasks.filter(task => task.status === 'Completed');
  const ongoing = projectTasks.filter(task => task.status === 'In Progress');
  const pending = projectTasks.filter(task => task.status === 'Pending');

  const progress = Math.round(
    (completed.length / projectTasks.length) * 100
  );

  const statusClass = status => status.toLowerCase().replace(' ', '-');

  const renderTaskList = (tasks, status) => (
    <div className="project-task-list">
      {tasks.map((task, index) => (
        <div className="project-task-item" key={task.title}>
          <div className="project-task-number">
            {String(index + 1).padStart(2, '0')}
          </div>

          <div className="project-task-content">
            <div className="project-task-title-row">
              <h4>{task.title}</h4>
              <span className={`project-task-status ${statusClass(status)}`}>
                {status}
              </span>
            </div>

            <p>{task.description}</p>
            <span className="project-task-category">{task.category}</span>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="projects-section">

      <div className="projects-page-header">
        <div>
          <span className="page-eyebrow">WORKSPACE / PROJECT MANAGEMENT</span>
          <h1>My Projects</h1>
          <p>Manage your engineering projects and track their progress.</p>
        </div>

        <div className="project-header-status">
          <span className="status-dot"></span>
          Workspace Active
        </div>
      </div>

      <div className="project-overview-banner">
        <div>
          <span className="project-tag">PROJECT OVERVIEW</span>
          <h2>CADSYNC</h2>
          <h3>Collaborative 3D CAD Viewer</h3>
          <p>
            A centralized engineering workspace designed to
            manage CAD projects, coordinate team activities
            and monitor design review progress.
          </p>
        </div>

        <div className="project-overview-id">
          <span>PROJECT REFERENCE</span>
          <strong>CAD-001</strong>
          <small>Engineering Project</small>
        </div>
      </div>

      <div className="project-summary-heading">
        <div>
          <h2>Project Information</h2>
          <p>Key information about your active project.</p>
        </div>
      </div>

      <div className="project-information-grid">
        <div className="project-info-card">
          <span>PROJECT NAME</span>
          <strong>CADSYNC</strong>
          <small>Collaborative CAD workspace</small>
        </div>

        <div className="project-info-card">
          <span>PROJECT CATEGORY</span>
          <strong>Engineering & Design</strong>
          <small>3D CAD management</small>
        </div>

        <div className="project-info-card">
          <span>PROJECT OWNER</span>
          <strong>Project Manager</strong>
          <small>Workspace administrator</small>
        </div>

        <div className="project-info-card">
          <span>CURRENT VERSION</span>
          <strong>V2</strong>
          <small>Current working version</small>
        </div>
      </div>

      {/* PROJECT PROGRESS AND CONFIGURATION */}

      <div className="project-management-grid">

        <div className="project-management-panel">
          <div className="project-panel-heading">
            <div>
              <span className="page-eyebrow">PROJECT STATUS</span>
              <h2>Progress Overview</h2>
            </div>
            <span className="project-active-badge">Active</span>
          </div>

          <div className="project-progress-number">
            <strong>{progress}%</strong>
            <span>Task completion</span>
          </div>

          <div className="project-progress-track">
            <div
              className="project-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p className="project-progress-description">
            {completed.length} out of {projectTasks.length} listed
            development tasks are marked as completed.
          </p>

          <div className="project-progress-details">
            <div>
              <strong>{completed.length}</strong>
              <span>Completed tasks</span>
            </div>
            <div>
              <strong>{ongoing.length}</strong>
              <span>In progress</span>
            </div>
            <div>
              <strong>{pending.length}</strong>
              <span>Pending tasks</span>
            </div>
          </div>
        </div>

        <div className="project-management-panel">
          <div className="project-panel-heading">
            <div>
              <span className="page-eyebrow">PROJECT CONFIGURATION</span>
              <h2>Project Details</h2>
            </div>
          </div>

          <div className="project-detail-row">
            <span>Project ID</span>
            <strong>CAD-001</strong>
          </div>

          <div className="project-detail-row">
            <span>Project Type</span>
            <strong>3D CAD Collaboration</strong>
          </div>

          <div className="project-detail-row">
            <span>Supported Formats</span>
            <strong>STL, OBJ, GLB</strong>
          </div>

          <div className="project-detail-row">
            <span>Current Version</span>
            <strong>V2</strong>
          </div>

          <div className="project-detail-row">
            <span>Project Status</span>
            <strong className="project-detail-active">Active</strong>
          </div>

          <div className="project-detail-row">
            <span>Team Size</span>
            <strong>3 Members</strong>
          </div>
        </div>
      </div>

      {/* DETAILED TASK TRACKER */}

      <div className="project-task-tracker">

        <div className="project-task-tracker-header">
          <div>
            <span className="page-eyebrow">DEVELOPMENT TRACKING</span>
            <h2>Project Task Breakdown</h2>
            <p>
              Detailed view of completed work, ongoing development
              and remaining activities.
            </p>
          </div>

          <div className="project-task-total">
            <strong>{projectTasks.length}</strong>
            <span>Total Tasks</span>
          </div>
        </div>

        <div className="project-task-group">
          <div className="project-task-group-heading">
            <h3>Completed Work</h3>
            <span>{completed.length} Tasks</span>
          </div>
          {renderTaskList(completed, 'Completed')}
        </div>

        <div className="project-task-group">
          <div className="project-task-group-heading">
            <h3>Currently In Progress</h3>
            <span>{ongoing.length} Task</span>
          </div>
          {renderTaskList(ongoing, 'In Progress')}
        </div>

        <div className="project-task-group">
          <div className="project-task-group-heading">
            <h3>Pending Activities</h3>
            <span>{pending.length} Tasks</span>
          </div>
          {renderTaskList(pending, 'Pending')}
        </div>

      </div>

      <div className="project-management-panel project-description-panel">
        <span className="page-eyebrow">ABOUT THE PROJECT</span>
        <h2>Project Description</h2>

        <p>
          CADSYNC is a collaborative 3D CAD project management
          platform that brings engineering design review and
          project coordination into one workspace. It supports
          model-based collaboration, design version tracking,
          annotation-based feedback and structured review
          activities between engineers, managers and reviewers.
        </p>

        <div className="project-description-footer">
          <span>PROJECT REFERENCE: CAD-001</span>
          <span>WORKSPACE STATUS: ACTIVE</span>
        </div>
      </div>

    </div>
  );
}

export default Projects;
