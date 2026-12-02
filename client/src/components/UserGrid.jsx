export default function UserGrid({ users, loading, onView, onEdit, onDelete, onStatus }) {
  if (loading) return <div className="card"><p className="empty">Loading users...</p></div>;
  if (!users.length) return <div className="card"><p className="empty">No users found.</p></div>;

  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Profile</th><th>Full Name</th><th>Email</th><th>Mobile</th><th>Gender</th>
              <th>Age</th><th>Country</th><th>Registered</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.profilePictureUrl ? <img className="avatar" src={user.profilePictureUrl} alt="" /> : <span className="avatar placeholder">{user.fullName[0]}</span>}</td>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.mobile}</td>
                <td>{user.gender}</td>
                <td>{user.age}</td>
                <td>{user.country}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td><span className={`status ${user.status.toLowerCase()}`}>{user.status}</span></td>
                <td>
                  <div className="row-actions">
                    <button onClick={() => onView(user)}>View</button>
                    <button onClick={() => onEdit(user)}>Edit</button>
                    <button className="danger" onClick={() => onDelete(user)}>Delete</button>
                    <button onClick={() => onStatus(user)}>{user.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
