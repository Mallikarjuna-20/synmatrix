const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function validateUser({ isUpdate = false } = {}) {
  return (req, res, next) => {
    const body = req.body;
    const errors = {};
    const required = ['fullName', 'email', 'mobile', 'age', 'dateOfBirth', 'gender', 'country', 'state', 'address'];

    if (!isUpdate) required.push('password', 'confirmPassword');
    for (const field of required) {
      if (body[field] === undefined || String(body[field]).trim() === '') {
        errors[field] = `${field.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())} is required`;
      }
    }

    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (body.mobile && !/^\+?[0-9]{10,15}$/.test(body.mobile)) {
      errors.mobile = 'Enter a valid mobile number';
    }
    if (body.age && (Number(body.age) < 1 || Number(body.age) > 120)) {
      errors.age = 'Age must be between 1 and 120';
    }
    if (body.dateOfBirth) {
      const dob = new Date(body.dateOfBirth);
      if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
        errors.dateOfBirth = 'Enter a valid date of birth';
      }
    }
    if (!isUpdate) {
      if (body.password && body.password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
      }
      if (body.password !== body.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
      if (body.termsAccepted !== 'true' && body.termsAccepted !== true) {
        errors.termsAccepted = 'You must accept the terms and conditions';
      }
    } else if (body.password) {
      if (body.password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
      }
      if (body.password !== body.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }
    if (req.file) {
      if (!allowedTypes.includes(req.file.mimetype)) {
        errors.profilePicture = 'Profile picture must be JPG, PNG, or WebP';
      }
      if (req.file.size > 2 * 1024 * 1024) {
        errors.profilePicture = 'Profile picture must be smaller than 2 MB';
      }
    }

    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });
    next();
  };
}
