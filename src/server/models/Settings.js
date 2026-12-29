import mongoose from 'mongoose';

// A single document with _id "owner".
const schema = new mongoose.Schema(
  {
    _id: String,
    displayName: { type: String, default: '' },
    intro: { type: String, default: '' },
    sessionVersion: { type: Number, default: 0 },
  },
  { versionKey: false },
);

export default mongoose.models.Settings ?? mongoose.model('Settings', schema);
