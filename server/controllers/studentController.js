import User from '../models/User.js';
import Class from '../models/Class.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';



// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin/Teacher)
export const getStudents = asyncHandler(async (req, res) => {
  const { class: classId, search, page = 1, limit = 10 } = req.query;
  
  let query = { userType: 'Student', isActive: true };
  
  if (classId) {
    query.class = classId;
  }
  
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { admissionNumber: { $regex: search, $options: 'i' } }
    ];
  }
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;
  
  const students = await User.find(query)
    .populate('class', 'className section academicYear')
    .skip(skip)
    .limit(limitNum)
    .sort({ createdAt: -1 });
    
  const total = await User.countDocuments(query);
  
  res.status(200).json(
    ApiResponse.success('Students retrieved successfully', {
      students,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalStudents: total,
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1
      }
    })
  );
});

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private (Admin/Teacher/Student)
export const getStudent = asyncHandler(async (req, res) => {
  const student = await User.findOne({
    _id: req.params.id,
    userType: 'Student'
  }).populate('class', 'className section academicYear');
  
  if (!student) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  res.status(200).json(ApiResponse.success('Student retrieved successfully', student));
});

// @desc    Create student
// @route   POST /api/students
// @access  Private (Admin)
export const createStudent = asyncHandler(async (req, res) => {
  const { 
    firstName, lastName, email, password, phone, address, 
    dateOfBirth, class: classId, parentName, parentPhone, 
    academicYear 
  } = req.body;

  // Check if class exists
  if (!classId) {
    return res.status(400).json(ApiResponse.error(400, 'Class is required for students'));
  }

  const classExists = await Class.findById(classId);
  if (!classExists) {
    return res.status(400).json(ApiResponse.error(400, 'Class not found'));
  }

  // Check if class has capacity
  if (classExists.currentStrength >= classExists.capacity) {
    return res.status(400).json(ApiResponse.error(400, 'Class is at full capacity'));
  }

  // Generate admission number
  const admissionNumber = `STU${Date.now()}${Math.floor(Math.random() * 100)}`;

  // Create student
  const studentData = {
    firstName,
    lastName,
    email,
    password: password || 'student123',
    phone,
    address,
    dateOfBirth,
    class: classId,
    userType: 'Student',
    parentName,
    parentPhone,
    academicYear: academicYear || new Date().getFullYear().toString(),
    admissionNumber
  };

  const student = await User.create(studentData);

  // Update class current strength
  classExists.currentStrength += 1;
  await classExists.save();

  res.status(201).json(
    ApiResponse.created('Student created successfully', student)
  );
});

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin)
export const updateStudent = asyncHandler(async (req, res) => {
  const { class: newClassId, ...updateData } = req.body;
  
  const student = await User.findOne({
    _id: req.params.id,
    userType: 'Student'
  });
  
  if (!student) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  // Handle class change
  if (newClassId) {
    const newClass = await Class.findById(newClassId);
    if (!newClass) {
      return res.status(400).json(ApiResponse.error(400, 'Class not found'));
    }
    
    // Check if moving to a different class
    if (!student.class || student.class.toString() !== newClassId) {
      // Decrement old class strength if exists
      if (student.class) {
        await Class.findByIdAndUpdate(student.class, {
          $inc: { currentStrength: -1 }
        });
      }
      
      // Check new class capacity
      if (newClass.currentStrength >= newClass.capacity) {
        return res.status(400).json(ApiResponse.error(400, 'New class is at full capacity'));
      }
      
      // Increment new class strength
      newClass.currentStrength += 1;
      await newClass.save();
    }
  }
  
  const updatedStudent = await User.findByIdAndUpdate(
    req.params.id,
    { ...updateData, class: newClassId || student.class },
    { new: true, runValidators: true }
  ).populate('class', 'className section academicYear');
  
  res.status(200).json(ApiResponse.success('Student updated successfully', updatedStudent));
});

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin)
export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await User.findOne({
    _id: req.params.id,
    userType: 'Student'
  });
  
  if (!student) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  // Soft delete - set isActive to false
  student.isActive = false;
  await student.save();
  
  // Decrement class strength
  if (student.class) {
    await Class.findByIdAndUpdate(student.class, {
      $inc: { currentStrength: -1 }
    });
  }
  
  res.status(200).json(ApiResponse.success('Student deactivated successfully'));
});

// @desc    Get student dashboard stats
// @route   GET /api/students/:id/dashboard
// @access  Private (Student/Admin/Teacher)
export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  
  const student = await User.findById(studentId)
    .populate('class', 'className section classTeacher');
  
  if (!student) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  // Get attendance stats
  const attendanceStats = await User.aggregate([
    { $match: { _id: student._id } },
    {
      $lookup: {
        from: 'attendances',
        localField: '_id',
        foreignField: 'student',
        as: 'attendance'
      }
    },
    {
      $project: {
        totalAttendance: { $size: '$attendance' },
        presentCount: {
          $size: {
            $filter: {
              input: '$attendance',
              as: 'att',
              cond: { $eq: ['$$att.status', 'present'] }
            }
          }
        }
      }
    }
  ]);
  
  // Get recent results
  const recentResults = await User.aggregate([
    { $match: { _id: student._id } },
    {
      $lookup: {
        from: 'results',
        localField: '_id',
        foreignField: 'student',
        as: 'results'
      }
    },
    { $unwind: '$results' },
    { $sort: { 'results.createdAt': -1 } },
    { $limit: 5 },
    {
      $project: {
        'results.subject': 1,
        'results.examName': 1,
        'results.marksObtained': 1,
        'results.totalMarks': 1,
        'results.percentage': 1,
        'results.grade': 1
      }
    }
  ]);
  
  const dashboardData = {
    student,
    attendance: attendanceStats[0] || { totalAttendance: 0, presentCount: 0 },
    recentResults: recentResults.map(r => r.results)
  };
  
  res.status(200).json(ApiResponse.success('Dashboard data retrieved', dashboardData));
});

// @desc    Fix all students without class (one-time migration)
// @route   POST /api/students/fix-classes
// @access  Private (Admin)
export const fixStudentsWithoutClass = asyncHandler(async (req, res) => {
  // Get default class
  const defaultClass = await Class.findOne({ isActive: true });
  
  if (!defaultClass) {
    return res.status(400).json(
      ApiResponse.error(400, 'No active class found. Create a class first.')
    );
  }
  
  // Find students without class
  const studentsWithoutClass = await User.find({
    userType: 'Student',
    isActive: true,
    $or: [
      { class: { $exists: false } },
      { class: null },
      { class: '' }
    ]
  });
  
  let updatedCount = 0;
  
  // Update each student
  for (const student of studentsWithoutClass) {
    student.class = defaultClass._id;
    await student.save();
    updatedCount++;
    
    // Update class strength
    defaultClass.currentStrength += 1;
  }
  
  await defaultClass.save();
  
  res.status(200).json(
    ApiResponse.success(`Assigned class to ${updatedCount} students`, {
      updatedCount,
      defaultClass: defaultClass.className
    })
  );
});