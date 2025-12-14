import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
  className: {
    type: String,
    required: [true, 'Please add class name'],
    trim: true
  },
  section: {
    type: String,
    required: [true, 'Please add section']
  },
  academicYear: {
    type: String,
    required: [true, 'Please add academic year']
  },
  classTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  subjects: [{
    name: String,
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  capacity: {
    type: Number,
    default: 40,
    min: 1,
    max: 60
  },
  currentStrength: {
    type: Number,
    default: 0
  },
  roomNumber: {
    type: String
  },
  schedule: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Class = mongoose.model('Class', classSchema);

export default Class;