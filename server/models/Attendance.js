import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused'],
    default: 'absent'
  },
  subject: {
    type: String,
    required: true // Make subject required
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  remarks: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate attendance for same student, same date, and same subject
attendanceSchema.index({ student: 1, date: 1, subject: 1 }, { 
  unique: true,
  name: 'attendance_unique_constraint'
});

// Remove or comment out the old index if exists
// attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

// Add helper method to check if attendance exists for student on a date
attendanceSchema.statics.checkIfAttendanceExists = async function(studentId, date, subject) {
  const startDate = new Date(date);
  startDate.setHours(0, 0, 0, 0);
  
  const endDate = new Date(date);
  endDate.setHours(23, 59, 59, 999);
  
  return await this.findOne({
    student: studentId,
    date: {
      $gte: startDate,
      $lte: endDate
    },
    subject: subject
  });
};

// Virtual for formatted date
attendanceSchema.virtual('formattedDate').get(function() {
  return this.date.toISOString().split('T')[0];
});

attendanceSchema.set('toJSON', { virtuals: true });
attendanceSchema.set('toObject', { virtuals: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;