import mongoose from 'mongoose';

// Only a pointer to a file in Google Drive. The file itself is never copied.
const schema = new mongoose.Schema(
  {
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true },
    driveFileId: { type: String, required: true },
    type: { type: String, enum: ['image', 'video'], required: true },
    caption: { type: String, default: '' },
    role: { type: String, enum: ['attachment', 'cover'], default: 'attachment' },
    order: { type: Number, required: true },
  },
  { versionKey: false, timestamps: true },
);

schema.index({ entryId: 1, order: 1 });
schema.index({ createdAt: -1 });

export default mongoose.models.Media ?? mongoose.model('Media', schema);
