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
  },
  { versionKey: false, timestamps: true },
);

schema.index({ date: -1, createdAt: -1 });
schema.index({ categoryId: 1, date: -1 });
schema.index({ tags: 1 });

export default mongoose.models.Entry ?? mongoose.model('Entry', schema);
