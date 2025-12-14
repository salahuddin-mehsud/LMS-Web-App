import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Please add first name'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Please add last name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password']
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date
  },
  profileImage: {
    type: String,
    default: ''
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  },
  subjects: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true,
  discriminatorKey: 'userType'
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Student Model
const studentSchema = new mongoose.Schema({
  admissionNumber: {
    type: String,
    unique: true,
    required: true
  },
  parentName: {
    type: String,
    required: true
  },
  parentPhone: {
    type: String
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  academicYear: {
    type: String,
    required: true
  }
});

// Teacher Model
const teacherSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    unique: true,
    required: true
  },
  qualification: {
    type: String
  },
  specialization: {
    type: String
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  salary: {
    type: Number
  },
  assignedClasses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  }]
});

// Admin Model
const adminSchema = new mongoose.Schema({
  adminId: {
    type: String,
    unique: true,
    required: true
  },
  department: {
    type: String
  }
});

User.discriminator('Student', studentSchema);
User.discriminator('Teacher', teacherSchema);
User.discriminator('Admin', adminSchema);

export default User;