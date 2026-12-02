import { useEffect, useState } from 'react';
import UserForm from './components/UserForm';
import UserGrid from './components/UserGrid';
import ViewModal from './components/ViewModal';
import { changeStatus, createUser, deleteUser, getUser, getUsers, updateUser } from './api';

export default function App() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await getUsers(search, status));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, [status]);

  const submit = async (formData) => {
    setBusy(true);
    setError('');
    setMessage('');
    setServerErrors({});
    try {
      const result = editingUser
        ? await updateUser(editingUser._id, formData)
        : await createUser(formData);
      setMessage(result.message);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setServerErrors(err.errors || {});
      setError(err.errors?.email || err.message);
    } finally {
      setBusy(false);
    }
  };

  const viewUser = async (user) => {
    try {
      setViewingUser(await getUser(user._id));
    } catch (err) {
      setError(err.message);
    }
  };

  const removeUser = async (user) => {
    if (!window.confirm(`Delete ${user.fullName}?`)) return;
    setBusy(true);
    try {
      const result = await deleteUser(user._id);
      setMessage(result.message);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (user) => {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setBusy(true);
    try {
      const result = await changeStatus(user._id, nextStatus);
      setMessage(result.message);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <header className="topbar">
        <div><p className="eyebrow">Admin Portal</p><h1>User Registration Management</h1></div>
      </header>
      {message && <div className="notice success" role="status">{message}</div>}
      {error && <div className="notice error-notice" role="alert">{error}</div>}
      <UserForm editingUser={editingUser} onSubmit={submit} onCancel={() => setEditingUser(null)} busy={busy} serverErrors={serverErrors} />
      <section className="grid-section">
        <div className="section-heading">
          <h2>Registered Users</h2>
          <div className="filters">
            <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadUsers()} placeholder="Search name or email" />
            <button type="button" className="secondary" onClick={loadUsers}>Search</button>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        <UserGrid users={users} loading={loading} onView={viewUser} onEdit={setEditingUser} onDelete={removeUser} onStatus={toggleStatus} />
      </section>
      <ViewModal user={viewingUser} onClose={() => setViewingUser(null)} />
    </main>
  );
}
