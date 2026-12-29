import mongoose from 'mongoose';
import { KINDS } from '../../lib/journal.js';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    defaultKind: { type: String, enum: KINDS, default: 'general' },
    isFallback: { type: Boolean, default: false }, // "Other": cannot be changed or deleted
    order: { type: Number, required: true },
  },
  { versionKey: false },
);

schema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.models.Category ?? mongoose.model('Category', schema);
