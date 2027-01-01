
import { useEffect, useState } from 'react';
import './Annotations.css';

const STORAGE_KEY = 'cadsync_annotations';

function Annotations({ onCountChange }) {
  const [comments, setComments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [component, setComponent] = useState('');
  const [comment, setComment] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [notification, setNotification] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    onCountChange?.(comments.length);
  }, [comments, onCountChange]);

  const showNotification = (message) => {
    const enabled =
      localStorage.getItem('cadsync_notifications') !== 'false';

    setNotification(enabled ? message : '');
  };

  const saveComment = () => {
    if (!component.trim() || !comment.trim()) {
      showNotification('Please enter component name and comment.');
      return;
    }

    if (editingId) {
      setComments((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                component: component.trim(),
                text: comment.trim(),
                priority,
                updatedAt: new Date().toLocaleString()
              }
            : item
        )
      );

      setEditingId(null);
      showNotification('Annotation updated successfully!');
    } else {
      const newComment = {
        id: Date.now(),
        component: component.trim(),
        text: comment.trim(),
        author: 'Reviewer',
        priority,
        status: 'Open',
        time: new Date().toLocaleString()
      };

      setComments((previous) => [newComment, ...previous]);
      showNotification('New annotation added successfully!');
    }

    setComponent('');
    setComment('');
    setPriority('Medium');
  };

  const editComment = (item) => {
    setEditingId(item.id);
    setComponent(item.component);
    setComment(item.text);
    setPriority(item.priority);
    setNotification('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setComponent('');
    setComment('');
    setPriority('Medium');
  };

  const deleteComment = (id) => {
    setComments((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (editingId === id) cancelEdit();
    showNotification('Annotation deleted successfully!');
  };

  const updateStatus = (id, status) => {
    setComments((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const filteredComments = comments.filter((item) => {
    const matchesSearch =
      item.component.toLowerCase().includes(search.toLowerCase()) ||
      item.text.toLowerCase().includes(search.toLowerCase()) ||
      item.author.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openCount = comments.filter(
    (item) => item.status === 'Open'
  ).length;

  const reviewCount = comments.filter(
    (item) => item.status === 'In Review'
  ).length;

  const resolvedCount = comments.filter(
    (item) => item.status === 'Resolved'
  ).length;

  return (
    <div className="annotations">

      <div className="annotation-header">
        <div>
          <span className="annotation-overline">
            DESIGN REVIEW WORKSPACE
          </span>
          <h2>Model Annotations</h2>
          <p>
            Manage component feedback, identify design issues
            and track review progress.
          </p>
        </div>

        <div className="annotation-total">
          <strong>{comments.length}</strong>
          <span>Total Annotations</span>
        </div>
      </div>

      {notification && (
        <div className="annotation-notification">
          <span>{notification}</span>
          <button onClick={() => setNotification('')}>×</button>
        </div>
      )}

      <div className="annotation-summary">

        <div className="annotation-stat">
          <span>Total Comments</span>
          <strong>{comments.length}</strong>
        </div>

        <div className="annotation-stat open-stat">
          <span>Open</span>
          <strong>{openCount}</strong>
        </div>

        <div className="annotation-stat review-stat">
          <span>In Review</span>
          <strong>{reviewCount}</strong>
        </div>

        <div className="annotation-stat resolved-stat">
          <span>Resolved</span>
          <strong>{resolvedCount}</strong>
        </div>

      </div>

      <div className="annotation-form">

        <div className="annotation-form-heading">
          <div>
            <h3>{editingId ? 'Edit Annotation' : 'Create New Annotation'}</h3>
            <p>
              Add feedback related to a specific CAD component.
            </p>
          </div>
        </div>

        <div className="annotation-fields">

          <label>
            Component Name
            <input
              type="text"
              placeholder="e.g. Front Wheel, Main Body..."
              value={component}
              onChange={(e) => setComponent(e.target.value)}
            />
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>

        </div>

        <label className="annotation-comment-label">
          Review Comment
          <textarea
            placeholder="Describe the design issue or required modification..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows="4"
          />
        </label>

        <div className="annotation-form-actions">

          {editingId && (
            <button
              className="annotation-cancel-btn"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}

          <button
            className="annotation-submit-btn"
            onClick={saveComment}
          >
            {editingId ? 'Save Changes' : '+ Add Annotation'}
          </button>

        </div>

      </div>

      <div className="annotation-management">

        <div className="annotation-list-header">
          <div>
            <h3>Review Comments</h3>
            <p>Track and manage all component-level feedback.</p>
          </div>

          <span>{filteredComments.length} Records</span>
        </div>

        <div className="annotation-toolbar">

          <input
            type="text"
            placeholder="Search component or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="In Review">In Review</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        <div className="annotation-records">

          {filteredComments.map((item) => (

            <div className="annotation-record" key={item.id}>

              <div className="annotation-record-top">

                <div>
                  <span className="annotation-component-label">
                    COMPONENT
                  </span>
                  <h4>{item.component}</h4>
                </div>

                <span className={`annotation-priority ${item.priority.toLowerCase()}`}>
                  {item.priority} Priority
                </span>

              </div>

              <p className="annotation-record-text">
                {item.text}
              </p>

              <div className="annotation-record-meta">
                <span>By {item.author}</span>
                <span>{item.updatedAt || item.time}</span>
              </div>

              <div className="annotation-record-footer">

                <label>
                  Review Status
                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateStatus(item.id, e.target.value)
                    }
                  >
                    <option value="Open">Open</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </label>

                <div className="annotation-actions">
                  <button
                    className="annotation-edit-btn"
                    onClick={() => editComment(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="annotation-delete-btn"
                    onClick={() => deleteComment(item.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>

            </div>

          ))}

          {filteredComments.length === 0 && (
            <div className="annotation-empty">
              <h3>No annotations found</h3>
              <p>
                Add a new annotation or change your search and filter.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Annotations;
