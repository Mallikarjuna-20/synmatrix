import express from 'express';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { validateUser } from '../middleware/validateUser.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }
});

function publicUser(user) {
  const result = user.toObject();
  delete result.password;
  if (result.profilePicture?.data) {
    result.profilePictureUrl = `data:${result.profilePicture.contentType};base64,${result.profilePicture.data.toString('base64')}`;
  }
  delete result.profilePicture;
  return result;
}

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = '' } = req.query;
    const filter = {};
    if (search.trim()) {
      filter.$or = [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } }
      ];
    }
    if (status === 'Active' || status === 'Inactive') filter.status = status;
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json(users.map(publicUser));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.post('/', upload.single('profilePicture'), validateUser(), async (req, res, next) => {
  try {
    const duplicate = await User.findOne({ email: req.body.email.toLowerCase() });
    if (duplicate) return res.status(409).json({ message: 'Duplicate email', errors: { email: 'Email is already registered' } });

    const hobbies = req.body.hobbies ? (Array.isArray(req.body.hobbies) ? req.body.hobbies : [req.body.hobbies]) : [];
    const user = await User.create({
      ...req.body,
      age: Number(req.body.age),
      hobbies,
      termsAccepted: true,
      password: await bcrypt.hash(req.body.password, 12),
      profilePicture: req.file ? { data: req.file.buffer, contentType: req.file.mimetype } : undefined
    });
    res.status(201).json({ message: 'User registered successfully', user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', upload.single('profilePicture'), validateUser({ isUpdate: true }), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (req.body.email && req.body.email.toLowerCase() !== user.email) {
      const duplicate = await User.findOne({ email: req.body.email.toLowerCase(), _id: { $ne: user._id } });
      if (duplicate) return res.status(409).json({ message: 'Duplicate email', errors: { email: 'Email is already registered' } });
    }

    user.fullName = req.body.fullName;
    user.email = req.body.email.toLowerCase();
    user.mobile = req.body.mobile;
    user.age = Number(req.body.age);
    user.dateOfBirth = req.body.dateOfBirth;
    user.gender = req.body.gender;
    user.country = req.body.country;
    user.state = req.body.state;
    user.hobbies = req.body.hobbies ? (Array.isArray(req.body.hobbies) ? req.body.hobbies : [req.body.hobbies]) : [];
    user.address = req.body.address;
    if (req.body.password) user.password = await bcrypt.hash(req.body.password, 12);
    if (req.file) user.profilePicture = { data: req.file.buffer, contentType: req.file.mimetype };
    await user.save();
    res.json({ message: 'User updated successfully', user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    if (!['Active', 'Inactive'].includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be Active or Inactive' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: `User ${req.body.status.toLowerCase()}`, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
