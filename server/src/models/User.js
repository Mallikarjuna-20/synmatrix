import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    mobile: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    country: { type: String, required: true },
    state: { type: String, required: true },
    hobbies: { type: [String], default: [] },
    profilePicture: {
      data: { type: Buffer, default: null },
      contentType: { type: String, default: null }
    },
    address: { type: String, required: true, trim: true },
    termsAccepted: { type: Boolean, required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
