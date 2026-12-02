import { useEffect, useState } from 'react';

const locations = {
  India: ['Andhra Pradesh', 'Delhi', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana'],
  'United States': ['California', 'Florida', 'New York', 'Texas', 'Washington'],
  'United Kingdom': ['England', 'Northern Ireland', 'Scotland', 'Wales'],
  Canada: ['Alberta', 'British Columbia', 'Ontario', 'Quebec']
};

const emptyForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  mobile: '',
  age: '',
  dateOfBirth: '',
  gender: '',
  country: '',
  state: '',
  hobbies: [],
  address: '',
  termsAccepted: false
};

export default function UserForm({ editingUser, onSubmit, onCancel, busy, serverErrors }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (editingUser) {
      setForm({
        ...emptyForm,
        ...editingUser,
        dateOfBirth: editingUser.dateOfBirth ? editingUser.dateOfBirth.slice(0, 10) : '',
        password: '',
        confirmPassword: '',
        termsAccepted: true,
        hobbies: editingUser.hobbies || []
      });
      setPreview(editingUser.profilePictureUrl || '');
    } else {
      setForm(emptyForm);
      setPreview('');
    }
  }, [editingUser]);

  useEffect(() => {
    if (serverErrors) setErrors((current) => ({ ...current, ...serverErrors }));
  }, [serverErrors]);

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const toggleHobby = (hobby) => {
    setForm((current) => ({
      ...current,
      hobbies: current.hobbies.includes(hobby)
        ? current.hobbies.filter((item) => item !== hobby)
        : [...current.hobbies, hobby]
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (!editingUser) {
      if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
      if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match';
      if (!form.termsAccepted) next.termsAccepted = 'You must accept the terms and conditions';
    } else if (form.password) {
      if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
      if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match';
    }
    if (!/^\+?[0-9]{10,15}$/.test(form.mobile)) next.mobile = 'Enter a valid mobile number';
    if (Number(form.age) < 1 || Number(form.age) > 120) next.age = 'Age must be between 1 and 120';
    if (!form.dateOfBirth || new Date(form.dateOfBirth) >= new Date()) next.dateOfBirth = 'Enter a valid date of birth';
    if (!form.gender) next.gender = 'Select a gender';
    if (!form.country) next.country = 'Select a country';
    if (!form.state) next.state = 'Select a state';
    if (!form.address.trim()) next.address = 'Address is required';
    if (profilePicture) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(profilePicture.type)) {
        next.profilePicture = 'Profile picture must be JPG, PNG, or WebP';
      } else if (profilePicture.size > 2 * 1024 * 1024) {
        next.profilePicture = 'Profile picture must be smaller than 2 MB';
      }
    }
    if (!editingUser && !profilePicture) next.profilePicture = 'Profile picture is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'hobbies') value.forEach((hobby) => data.append('hobbies', hobby));
      else if (!['_id', 'status', 'createdAt', 'updatedAt', 'profilePictureUrl'].includes(key)) data.append(key, value);
    });
    if (profilePicture) data.set('profilePicture', profilePicture);
    onSubmit(data);
  };

  const reset = () => {
    setForm(emptyForm);
    setProfilePicture(null);
    setPreview('');
    setErrors({});
  };

  const handleFile = (event) => {
    const file = event.target.files[0];
    setProfilePicture(file || null);
    setPreview(file ? URL.createObjectURL(file) : '');
  };

  return (
    <form className="card form-card" onSubmit={submit} noValidate>
      <div className="section-heading">
        <h2>{editingUser ? 'Edit User' : 'Register User'}</h2>
        {editingUser && <button type="button" className="text-button" onClick={onCancel}>Cancel edit</button>}
      </div>

      <div className="form-grid">
        <label>Full Name *<input value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} /><span className="error">{errors.fullName}</span></label>
        <label>Email Address *<input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} /><span className="error">{errors.email}</span></label>
        {!editingUser && <>
          <label>Password *<input type="password" value={form.password} onChange={(e) => setField('password', e.target.value)} /><span className="error">{errors.password}</span></label>
          <label>Confirm Password *<input type="password" value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} /><span className="error">{errors.confirmPassword}</span></label>
        </>}
        {editingUser && <>
          <label>New Password (optional)<input type="password" value={form.password} onChange={(e) => setField('password', e.target.value)} /></label>
          <label>Confirm New Password<input type="password" value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} /><span className="error">{errors.confirmPassword}</span></label>
        </>}
        <label>Mobile Number *<input type="tel" value={form.mobile} onChange={(e) => setField('mobile', e.target.value)} /><span className="error">{errors.mobile}</span></label>
        <label>Age *<input type="number" min="1" max="120" value={form.age} onChange={(e) => setField('age', e.target.value)} /><span className="error">{errors.age}</span></label>
        <label>Date of Birth *<input type="date" value={form.dateOfBirth} onChange={(e) => setField('dateOfBirth', e.target.value)} /><span className="error">{errors.dateOfBirth}</span></label>
        <fieldset>
          <legend>Gender *</legend>
          {['Male', 'Female', 'Other'].map((gender) => (
            <label className="inline-label" key={gender}><input type="radio" name="gender" checked={form.gender === gender} onChange={() => setField('gender', gender)} /> {gender}</label>
          ))}
          <span className="error">{errors.gender}</span>
        </fieldset>
        <label>Country *<select value={form.country} onChange={(e) => setField('country', e.target.value)}><option value="">Select country</option>{Object.keys(locations).map((country) => <option key={country}>{country}</option>)}</select><span className="error">{errors.country}</span></label>
        <label>State *<select value={form.state} onChange={(e) => setField('state', e.target.value)} disabled={!form.country}><option value="">Select state</option>{(locations[form.country] || []).map((state) => <option key={state}>{state}</option>)}</select><span className="error">{errors.state}</span></label>
        <fieldset className="full-width">
          <legend>Hobbies / Interests</legend>
          {['Reading', 'Sports', 'Music', 'Travel', 'Gaming', 'Cooking'].map((hobby) => (
            <label className="inline-label" key={hobby}><input type="checkbox" checked={form.hobbies.includes(hobby)} onChange={() => toggleHobby(hobby)} /> {hobby}</label>
          ))}
        </fieldset>
        <label className="full-width">Profile Picture *{preview && <img className="preview" src={preview} alt="Profile preview" />}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} /><span className="error">{errors.profilePicture}</span></label>
        <label className="full-width">Address *<textarea rows="3" value={form.address} onChange={(e) => setField('address', e.target.value)} /><span className="error">{errors.address}</span></label>
        {!editingUser && <label className="full-width inline-label terms"><input type="checkbox" checked={form.termsAccepted} onChange={(e) => setField('termsAccepted', e.target.checked)} /> I accept the Terms and Conditions<span className="error">{errors.termsAccepted}</span></label>}
      </div>

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Saving...' : editingUser ? 'Update User' : 'Submit'}</button>
        {!editingUser && <button type="button" className="secondary" onClick={reset}>Reset</button>}
      </div>
    </form>
  );
}
