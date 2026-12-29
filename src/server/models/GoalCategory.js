import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    year: { type: Number, required: true },
    name: { type: String, required: true },
    order: { type: Number, required: true },
  },
  { versionKey: false },
);

// Names are unique within a year, ignoring capitals.
schema.index({ year: 1, name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.models.GoalCategory ?? mongoose.model('GoalCategory', schema);
