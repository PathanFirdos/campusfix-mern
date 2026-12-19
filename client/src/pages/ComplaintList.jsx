// Shows a list of complaints. Admin also gets a status dropdown.
const STATUSES = ['Open', 'In Progress', 'Resolved'];

export default function ComplaintList({ complaints, isAdmin, onStatusChange }) {
  if (complaints.length === 0) {
    return <p className="muted">No complaints found.</p>;
  }

  return (
    <div>
      {complaints.map((c) => (
        <div className="item" key={c._id}>
          <div className="row">
            <strong>{c.title}</strong>
            <span className={`badge ${c.status.replace(' ', '-')}`}>{c.status}</span>
          </div>
          <p className="muted">
            {c.category} | {c.location} | {new Date(c.createdAt).toLocaleString()}
            {isAdmin && c.createdBy ? ` | by ${c.createdBy.name}` : ''}
          </p>
          <p>{c.description}</p>
          {isAdmin && (
            <label>
              Change status
              <select value={c.status} onChange={(e) => onStatusChange(c._id, e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          )}
        </div>
      ))}
    </div>
  );
}
