import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  reminderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reminder',
    required: false
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['warning', 'info', 'success', 'danger'],
    default: 'info'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  scheduledDate: {
    type: String // YYYY-MM-DD
  }
}, {
  timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
