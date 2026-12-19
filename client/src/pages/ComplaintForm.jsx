// Form for a student to submit a new complaint
import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const CATEGORIES = ['Wi-Fi/Network', 'Water', 'Classroom', 'Lab', 'Security', 'Faculty/Staff', 'Placement', 'ID Card/Admin', 'Other'];
const EMPTY = { title: '', description: '', category: CATEGORIES[0], location: '' };

export default function ComplaintForm({ onCreated }) {
  const { token } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await api('/complaints', { method: 'POST', body: form, token });
      setForm(EMPTY);
      setSuccess('Complaint submitted');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Report a problem</h2>
      <label>
        Title
        <input value={form.title} maxLength={100} onChange={(e) => update('title', e.target.value)} required />
      </label>
      <label>
        Category
        <select value={form.category} onChange={(e) => update('category', e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label>
        Location
        <input value={form.location} maxLength={100} onChange={(e) => update('location', e.target.value)} required />
      </label>
      <label>
        Description
        <textarea rows={3} value={form.description} maxLength={1000} onChange={(e) => update('description', e.target.value)} required />
      </label>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Submitting...' : 'Submit complaint'}</button>
    </form>
  );
}
