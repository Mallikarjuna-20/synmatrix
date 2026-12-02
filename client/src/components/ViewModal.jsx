export default function ViewModal({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="card modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <div className="section-heading">
          <h2>User Details</h2>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </div>
        {user.profilePictureUrl && <img className="detail-avatar" src={user.profilePictureUrl} alt={user.fullName} />}
        <dl className="details-grid">
          <div><dt>Full Name</dt><dd>{user.fullName}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Mobile</dt><dd>{user.mobile}</dd></div>
          <div><dt>Age</dt><dd>{user.age}</dd></div>
          <div><dt>Date of Birth</dt><dd>{new Date(user.dateOfBirth).toLocaleDateString()}</dd></div>
          <div><dt>Gender</dt><dd>{user.gender}</dd></div>
          <div><dt>Country</dt><dd>{user.country}</dd></div>
          <div><dt>State</dt><dd>{user.state}</dd></div>
          <div><dt>Hobbies</dt><dd>{user.hobbies?.join(', ') || 'None'}</dd></div>
          <div><dt>Status</dt><dd>{user.status}</dd></div>
          <div className="full-width"><dt>Address</dt><dd>{user.address}</dd></div>
          <div><dt>Created</dt><dd>{new Date(user.createdAt).toLocaleString()}</dd></div>
          <div><dt>Modified</dt><dd>{new Date(user.updatedAt).toLocaleString()}</dd></div>
        </dl>
      </section>
    </div>
  );
}
