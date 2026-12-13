import { Schema, Types } from 'mongoose';
import client from './client';

const focusSessionSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },
    taskId: {
      type: Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      required: true,
    },
    durationSeconds: {
      type: Number,
      required: true,
      min: 1,
    },
    type: {
      type: String,
      enum: ['FOCUS', 'BREAK'],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

focusSessionSchema.index({ userId: 1, startedAt: 1 });

const FocusSession = client.model('FocusSession', focusSessionSchema);

export { focusSessionSchema, FocusSession };
