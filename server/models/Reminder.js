import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  date: {
    type: String, // Format: YYYY-MM-DD
    required: true
  },
  status: {
    type: String,
    enum: ['Completed', 'Missed'],
    required: true
  },
  takenAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  }
}, { _id: true });

const reminderSchema = new mongoose.Schema({
  medicineName: {
    type: String,
    required: [true, 'Medicine name is required'],
    trim: true
  },
  dosage: {
    type: String,
    required: [true, 'Dosage is required'],
    trim: true
  },
  purpose: {
    type: String,
    trim: true,
    default: ''
  },
  instructions: {
    type: String,
    trim: true,
    default: ''
  },
  frequency: {
    type: String,
    required: [true, 'Frequency is required'],
    enum: {
      values: ['Daily', 'Weekly', 'Monthly'],
      message: 'Frequency must be Daily, Weekly, or Monthly'
    }
  },
  time: {
    type: String,
    required: [true, 'Reminder time is required'], // e.g. "08:00 AM" or "20:00"
    trim: true
  },
  daysOfWeek: {
    type: [String], // e.g. ["Monday", "Wednesday", "Friday"] or ["0", "2", "4"]
    default: []
  },
  dayOfMonth: {
    type: Number, // 1 to 31
    min: 1,
    max: 31,
    default: null
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  history: [historySchema]
}, {
  timestamps: true
});

const Reminder = mongoose.model('Reminder', reminderSchema);

export default Reminder;
