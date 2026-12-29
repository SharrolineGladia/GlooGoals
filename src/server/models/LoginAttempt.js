import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    _id: String, // the visitor's IP address
    count: Number,
    expiresAt: { type: Date, expires: 0 }, // MongoDB removes expired documents
  },
  { versionKey: false },
);

export default mongoose.models.LoginAttempt ?? mongoose.model('LoginAttempt', schema);
