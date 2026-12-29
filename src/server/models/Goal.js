import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    year: { type: Number, required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'GoalCategory', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    notes: { type: String, default: '' },
    targetDate: { type: String, default: '' }, // "YYYY-MM-DD", so no time zone shifts
    status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    completedAt: { type: Date, default: null },
    order: { type: Number, required: true },
  },
  { versionKey: false, timestamps: true },
);

schema.index({ year: 1, categoryId: 1, order: 1 });

export default mongoose.models.Goal ?? mongoose.model('Goal', schema);
