
import './TeamMembers.css';

function TeamMembers() {
  const members = [
    {
      id: 1,
      name: 'Project Owner',
      role: 'Engineer',
      initial: 'P'
    },
    {
      id: 2,
      name: 'Design Manager',
      role: 'Manager',
      initial: 'M'
    },
    {
      id: 3,
      name: 'Quality Reviewer',
      role: 'Reviewer',
      initial: 'R'
    }
  ];

  return (
    <section className="team-members" id="team">
      <div className="team-heading">
        <div>
          <h2>Team Members</h2>
          <p>Manage your CAD project team</p>
        </div>

        <span className="member-count">
          {members.length} Members
        </span>
      </div>

      <div className="team-list">
        {members.map((member) => (
          <div className="member-card" key={member.id}>
            <div className="member-avatar">
              {member.initial}
            </div>

            <div className="member-info">
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>

            <span className={`role-badge ${member.role.toLowerCase()}`}>
              {member.role}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TeamMembers;
