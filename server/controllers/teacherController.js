import User from '../models/User.js';
import Class from '../models/Class.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin)
export const getTeachers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  
  let query = { userType: 'Teacher', isActive: true };
  
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } }
    ];
  }
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;
  
  const teachers = await User.find(query)
    .populate('assignedClasses', 'className section')
    .skip(skip)
    .limit(limitNum)
    .sort({ createdAt: -1 });
    
  const total = await User.countDocuments(query);
  
  res.status(200).json(
    ApiResponse.success('Teachers retrieved successfully', {
      teachers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalTeachers: total,
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1
      }
    })
  );
});

// @desc    Get single teacher
// @route   GET /api/teachers/:id
// @access  Private (Admin/Teacher)
export const getTeacher = asyncHandler(async (req, res) => {
  const teacher = await User.findOne({
    _id: req.params.id,
    userType: 'Teacher'
  }).populate('assignedClasses', 'className section');
  
  if (!teacher) {
    return res.status(404).json(ApiResponse.error(404, 'Teacher not found'));
  }
  
  res.status(200).json(ApiResponse.success('Teacher retrieved successfully', teacher));
});


export const getAllTeachers = asyncHandler(async (req, res) => {
  const teachers = await User.find({ 
    userType: 'Teacher',
    isActive: true 
  })
    .select('firstName lastName email employeeId')
    .sort({ firstName: 1, lastName: 1 });
  
  res.status(200).json(
    ApiResponse.success('Teachers retrieved successfully', teachers)
  );
});

// @desc    Create teacher
// @route   POST /api/teachers
// @access  Private (Admin)
export const createTeacher = asyncHandler(async (req, res) => {
  const { assignedClasses, ...teacherData } = req.body;
  
  // Check if assigned classes exist
  if (assignedClasses && assignedClasses.length > 0) {
    const classes = await Class.find({ _id: { $in: assignedClasses } });
    if (classes.length !== assignedClasses.length) {
      return res.status(404).json(ApiResponse.error(404, 'One or more classes not found'));
    }
  }
  
  // Generate employee ID
  const employeeId = `TCH${Date.now()}`;
  
  const teacher = await User.create({
    ...teacherData,
    employeeId,
    assignedClasses,
    userType: 'Teacher',
    role: 'teacher'
  });
  
  // Update classes with teacher assignment
  if (assignedClasses && assignedClasses.length > 0) {
    await Class.updateMany(
      { _id: { $in: assignedClasses } },
      { $set: { classTeacher: teacher._id } }
    );
  }
  
  res.status(201).json(ApiResponse.created('Teacher created successfully', teacher));
});

// @desc    Update teacher
// @route   PUT /api/teachers/:id
// @access  Private (Admin)
export const updateTeacher = asyncHandler(async (req, res) => {
  const { assignedClasses, ...updateData } = req.body;
  
  const teacher = await User.findOne({
    _id: req.params.id,
    userType: 'Teacher'
  });
  
  if (!teacher) {
    return res.status(404).json(ApiResponse.error(404, 'Teacher not found'));
  }
  
  // Handle class assignments
  if (assignedClasses) {
    // Remove teacher from old classes
    await Class.updateMany(
      { classTeacher: teacher._id },
      { $unset: { classTeacher: '' } }
    );
    
    // Assign teacher to new classes
    if (assignedClasses.length > 0) {
      await Class.updateMany(
        { _id: { $in: assignedClasses } },
        { $set: { classTeacher: teacher._id } }
      );
    }
  }
  
  const updatedTeacher = await User.findByIdAndUpdate(
    req.params.id,
    { ...updateData, assignedClasses },
    { new: true, runValidators: true }
  );
  
  res.status(200).json(ApiResponse.success('Teacher updated successfully', updatedTeacher));
});

// @desc    Delete teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin)
export const deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await User.findOne({
    _id: req.params.id,
    userType: 'Teacher'
  });
  
  if (!teacher) {
    return res.status(404).json(ApiResponse.error(404, 'Teacher not found'));
  }
  
  // Soft delete
  teacher.isActive = false;
  await teacher.save();
  
  // Remove teacher from assigned classes
  await Class.updateMany(
    { classTeacher: teacher._id },
    { $unset: { classTeacher: '' } }
  );
  
  res.status(200).json(ApiResponse.success('Teacher deactivated successfully'));
});

// @desc    Get teacher dashboard
// @route   GET /api/teachers/:id/dashboard
// @access  Private (Teacher/Admin)
export const getTeacherDashboard = asyncHandler(async (req, res) => {
  const teacherId = req.params.id;
  
  const teacher = await User.findById(teacherId)
    .populate('assignedClasses', 'className section currentStrength');
  
  if (!teacher) {
    return res.status(404).json(ApiResponse.error(404, 'Teacher not found'));
  }
  
  // Get students count in assigned classes
  const studentCount = await User.countDocuments({
    userType: 'Student',
    class: { $in: teacher.assignedClasses.map(c => c._id) },
    isActive: true
  });
  
  // Get today's attendance for teacher's classes
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayAttendance = await User.aggregate([
    {
      $match: {
        userType: 'Student',
        class: { $in: teacher.assignedClasses.map(c => c._id) }
      }
    },
    {
      $lookup: {
        from: 'attendances',
        let: { studentId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$student', '$$studentId'] },
                  { $gte: ['$date', today] }
                ]
              }
            }
          }
        ],
        as: 'todayAttendance'
      }
    },
    {
      $project: {
        studentName: { $concat: ['$firstName', ' ', '$lastName'] },
        attendanceStatus: {
          $cond: {
            if: { $gt: [{ $size: '$todayAttendance' }, 0] },
            then: { $arrayElemAt: ['$todayAttendance.status', 0] },
            else: 'not marked'
          }
        }
      }
    }
  ]);
  
  const dashboardData = {
    teacher,
    stats: {
      totalClasses: teacher.assignedClasses.length,
      totalStudents: studentCount,
      todayAttendance: todayAttendance.length
    },
    todayAttendance
  };
  
  res.status(200).json(ApiResponse.success('Teacher dashboard retrieved', dashboardData));
});