import mongoose from 'mongoose';
import { KINDS } from '../../lib/journal.js';

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: String, required: true }, // "YYYY-MM-DD", so no time zone shifts
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    kind: { type: String, enum: KINDS, default: 'general' },
    content: { type: String, default: '' },
    tags: { type: [String], default: [] },
    links: { type: [{ _id: false, label: String, url: String }], default: [] },
    details: {
      author: String,
      startedOn: String,
      finishedOn: String,
      rating: Number,
      status: String,
      progressNote: String,
      activityName: String,
    },
    // Present only while the entry is shared. The link itself is never stored.
    share: { type: new mongoose.Schema({ tokenHash: String, createdAt: Date }, { _id: false }), default: undefined },
  },
  { versionKey: false, timestamps: true },
);

schema.index({ date: -1, createdAt: -1 });
schema.index({ categoryId: 1, date: -1 });
schema.index({ tags: 1 });
schema.index({ kind: 1, date: -1 });
schema.index({ 'share.tokenHash': 1 }, { unique: true, sparse: true });

export default mongoose.models.Entry ?? mongoose.model('Entry', schema);
