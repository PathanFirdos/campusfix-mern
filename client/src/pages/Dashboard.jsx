// Main page: students submit and track complaints, admin manages all complaints
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ComplaintForm from './ComplaintForm';
import ComplaintList from './ComplaintList';

const STATUSES = ['Open', 'In Progress', 'Resolved'];

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const isAdmin = user.role === 'admin';
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const query = filter ? `?status=${encodeURIComponent(filter)}` : '';
      const data = await api('/complaints' + query, { token });
      setComplaints(data.complaints);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, token]);

  useEffect(() => {
    // Fetching data on load and when the filter changes is the normal use of an effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function changeStatus(id, status) {
    setError('');
    try {
      await api(`/complaints/${id}/status`, { method: 'PATCH', body: { status }, token });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <div className="row">
        <div>
          <h1>CampusFix</h1>
          <p className="muted">{user.name} ({user.role})</p>
        </div>
        <button type="button" className="secondary" onClick={logout}>Logout</button>
      </div>

      {!isAdmin && <ComplaintForm onCreated={load} />}

      <div className="row">
        <h2>{isAdmin ? 'All complaints' : 'My complaints'}</h2>
        <label>
          Filter
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <ComplaintList complaints={complaints} isAdmin={isAdmin} onStatusChange={changeStatus} />
      )}
    </div>
  );
}
