import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  examType: {
    type: String,
    required: true,
    enum: ['midterm', 'final', 'quiz', 'assignment']
  },
  examName: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  marksObtained: {
    type: Number,
    required: true,
    min: 0
  },
  totalMarks: {
    type: Number,
    required: true,
    min: 0
  },
  percentage: {
    type: Number,
    min: 0,
    max: 100
  },
  grade: {
    type: String
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  remarks: {
    type: String,
    trim: true
  },
  published: {
    type: Boolean,
    default: false
  },
  publishedDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Fix the pre-save hook - make sure it's defined correctly
resultSchema.pre('save', function(next) {
  // Calculate percentage
  if (this.marksObtained && this.totalMarks) {
    this.percentage = (this.marksObtained / this.totalMarks) * 100;
    
    // Calculate grade
    if (this.percentage >= 90) this.grade = 'A+';
    else if (this.percentage >= 80) this.grade = 'A';
    else if (this.percentage >= 70) this.grade = 'B+';
    else if (this.percentage >= 60) this.grade = 'B';
    else if (this.percentage >= 50) this.grade = 'C';
    else if (this.percentage >= 40) this.grade = 'D';
    else this.grade = 'F';
  }
  
  // Set published date if publishing
  if (this.published && !this.publishedDate) {
    this.publishedDate = new Date();
  }
  
  // Make sure next is a function before calling it
  if (typeof next === 'function') {
    next();
  }
});

const Result = mongoose.model('Result', resultSchema);

export default Result;