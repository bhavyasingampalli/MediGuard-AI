import Reminder from '../models/Reminder.js';
import Notification from '../models/Notification.js';

// Helper: Format date to YYYY-MM-DD
const formatDate = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Parse time string "08:00 AM" or "20:00" to minutes from midnight
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const modifier = match[3];

  if (modifier) {
    if (modifier.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (modifier.toUpperCase() === 'AM' && hours === 12) hours = 0;
  }
  return hours * 60 + minutes;
};

// Helper: Check if reminder is due on target date
const isReminderDueOnDate = (reminder, targetDate) => {
  const dateObj = new Date(targetDate + 'T00:00:00');
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = dayNames[dateObj.getDay()];
  const currentDayNumString = String(dateObj.getDay());
  const currentDayOfMonth = dateObj.getDate();

  if (reminder.frequency === 'Daily') {
    return true;
  } else if (reminder.frequency === 'Weekly') {
    if (!reminder.daysOfWeek || reminder.daysOfWeek.length === 0) return true;
    return reminder.daysOfWeek.some(day => 
      day.toLowerCase() === currentDayName.toLowerCase() || day === currentDayNumString
    );
  } else if (reminder.frequency === 'Monthly') {
    return reminder.dayOfMonth === currentDayOfMonth;
  }
  return false;
};

// @desc    Create a new reminder
// @route   POST /api/reminders
export const createReminder = async (req, res) => {
  try {
    const { medicineName, dosage, purpose, instructions, frequency, time, daysOfWeek, dayOfMonth, startDate, endDate } = req.body;

    if (!medicineName || !dosage || !frequency || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide medicineName, dosage, frequency, and time'
      });
    }

    const reminder = new Reminder({
      medicineName,
      dosage,
      purpose,
      instructions,
      frequency,
      time,
      daysOfWeek: daysOfWeek || [],
      dayOfMonth: dayOfMonth || null,
      startDate: startDate || new Date(),
      endDate: endDate || null
    });

    const savedReminder = await reminder.save();

    // Create creation notification
    await Notification.create({
      reminderId: savedReminder._id,
      title: 'New Reminder Set',
      message: `Scheduled ${frequency} reminder for ${medicineName} (${dosage}) at ${time}.`,
      type: 'info'
    });

    res.status(201).json({
      success: true,
      data: savedReminder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update a reminder
// @route   PUT /api/reminders/:id
export const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    const updatedReminder = await Reminder.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updatedReminder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a reminder
// @route   DELETE /api/reminders/:id
export const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    await reminder.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Reminder deleted successfully',
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get Today's Reminders
// @route   GET /api/reminders/today
export const getTodaysReminders = async (req, res) => {
  try {
    const targetDateStr = req.query.date || formatDate();
    const reminders = await Reminder.find({ isActive: true });

    const now = new Date();
    const isToday = targetDateStr === formatDate(now);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todaysList = [];

    for (const reminder of reminders) {
      if (isReminderDueOnDate(reminder, targetDateStr)) {
        // Check history log for this specific date
        const historyItem = reminder.history.find(h => h.date === targetDateStr);
        let status = 'Upcoming';

        if (historyItem) {
          status = historyItem.status;
        } else if (isToday) {
          const reminderMinutes = parseTimeToMinutes(reminder.time);
          if (currentMinutes > reminderMinutes) {
            status = 'Missed';
          } else {
            status = 'Upcoming';
          }
        }

        todaysList.push({
          _id: reminder._id,
          medicineName: reminder.medicineName,
          dosage: reminder.dosage,
          purpose: reminder.purpose,
          instructions: reminder.instructions,
          frequency: reminder.frequency,
          time: reminder.time,
          status,
          date: targetDateStr,
          takenAt: historyItem ? historyItem.takenAt : null
        });
      }
    }

    res.status(200).json({
      success: true,
      count: todaysList.length,
      date: targetDateStr,
      data: todaysList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get Upcoming Reminders
// @route   GET /api/reminders/upcoming
export const getUpcomingReminders = async (req, res) => {
  try {
    const activeReminders = await Reminder.find({ isActive: true });
    const todayStr = formatDate();

    const upcomingList = activeReminders.map(reminder => {
      // Find today's status or default to Upcoming
      const historyItem = reminder.history.find(h => h.date === todayStr);
      const status = historyItem ? historyItem.status : 'Upcoming';

      return {
        _id: reminder._id,
        medicineName: reminder.medicineName,
        dosage: reminder.dosage,
        frequency: reminder.frequency,
        time: reminder.time,
        daysOfWeek: reminder.daysOfWeek,
        dayOfMonth: reminder.dayOfMonth,
        purpose: reminder.purpose,
        instructions: reminder.instructions,
        status,
        nextScheduledDate: todayStr
      };
    });

    res.status(200).json({
      success: true,
      count: upcomingList.length,
      data: upcomingList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get Medicine History (Completed & Missed logs)
// @route   GET /api/reminders/history
export const getMedicineHistory = async (req, res) => {
  try {
    const reminders = await Reminder.find();
    let historyLogs = [];

    reminders.forEach(reminder => {
      reminder.history.forEach(log => {
        historyLogs.push({
          reminderId: reminder._id,
          medicineName: reminder.medicineName,
          dosage: reminder.dosage,
          frequency: reminder.frequency,
          time: reminder.time,
          date: log.date,
          status: log.status,
          takenAt: log.takenAt,
          notes: log.notes
        });
      });
    });

    // Sort by date descending
    historyLogs.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      success: true,
      count: historyLogs.length,
      data: historyLogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update Status of a Reminder for a specific date (Mark Completed / Missed)
// @route   POST /api/reminders/:id/status
export const updateReminderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, status, notes } = req.body; // status: 'Completed' | 'Missed'

    if (!['Completed', 'Missed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either Completed or Missed'
      });
    }

    const targetDateStr = date || formatDate();
    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Check if log entry for targetDateStr already exists
    const existingIndex = reminder.history.findIndex(h => h.date === targetDateStr);

    if (existingIndex >= 0) {
      reminder.history[existingIndex].status = status;
      reminder.history[existingIndex].takenAt = status === 'Completed' ? new Date() : null;
      if (notes) reminder.history[existingIndex].notes = notes;
    } else {
      reminder.history.push({
        date: targetDateStr,
        status,
        takenAt: status === 'Completed' ? new Date() : null,
        notes: notes || ''
      });
    }

    await reminder.save();

    // Create Notification
    await Notification.create({
      reminderId: reminder._id,
      title: `Medication ${status}`,
      message: `Dose of ${reminder.medicineName} (${reminder.dosage}) was marked as ${status}.`,
      type: status === 'Completed' ? 'success' : 'danger',
      scheduledDate: targetDateStr
    });

    res.status(200).json({
      success: true,
      message: `Reminder marked as ${status}`,
      data: reminder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
