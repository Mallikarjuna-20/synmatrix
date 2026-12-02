import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
import usersRouter from './routes/users.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/users', usersRouter);

app.use((error, req, res, next) => {
  if (error?.code === 11000) {
    return res.status(409).json({ message: 'Duplicate email', errors: { email: 'Email is already registered' } });
  }
  if (error?.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(error.errors)) errors[field] = detail.message;
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Internal server error' });
});

const port = Number(process.env.PORT || 5000);
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
