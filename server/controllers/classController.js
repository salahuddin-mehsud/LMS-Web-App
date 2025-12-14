import Class from '../models/Class.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private (Admin/Teacher)
export const getClasses = asyncHandler(async (req, res) => {
  const classes = await Class.find({})
    .populate('classTeacher', 'firstName lastName')
    .sort({ className: 1, section: 1 });
  
  res.status(200).json(
    ApiResponse.success('Classes retrieved successfully', classes)
  );
});

export const getStudentClass = asyncHandler(async (req, res) => {
  // Get student's profile
  const student = await User.findById(req.user.id)
    .populate('class', 'className section academicYear classTeacher subjects');
  
  if (!student) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  if (!student.class) {
    return res.status(404).json(
      ApiResponse.error(404, 'Student is not assigned to any class')
    );
  }
  
  // Populate class teacher details
  const classData = await Class.findById(student.class._id)
    .populate('classTeacher', 'firstName lastName email');
  
  res.status(200).json(
    ApiResponse.success('Student class retrieved', classData)
  );
});
// @desc    Get all active classes for dropdowns
// @route   GET /api/classes/active
// @access  Private (Admin/Teacher)
export const getActiveClasses = asyncHandler(async (req, res) => {
  const classes = await Class.find({ isActive: true })
    .select('className section academicYear currentStrength capacity')
    .populate('classTeacher', 'firstName lastName')
    .sort({ className: 1, section: 1 });
  
  res.status(200).json(
    ApiResponse.success('Active classes retrieved', classes)
  );
});

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private (Admin/Teacher)
export const getClass = asyncHandler(async (req, res) => {
  const classData = await Class.findById(req.params.id)
    .populate('classTeacher', 'firstName lastName email phone');
  
  if (!classData) {
    return res.status(404).json(ApiResponse.error(404, 'Class not found'));
  }
  
  res.status(200).json(
    ApiResponse.success('Class retrieved successfully', classData)
  );
});

// @desc    Create class
// @route   POST /api/classes
// @access  Private (Admin)
export const createClass = asyncHandler(async (req, res) => {
  const { 
    className, 
    section, 
    academicYear, 
    classTeacher, 
    subjects,
    capacity,
    roomNumber,
    schedule 
  } = req.body;
  
  // Check if class already exists
  const existingClass = await Class.findOne({ 
    className, 
    section, 
    academicYear 
  });
  
  if (existingClass) {
    return res.status(400).json(
      ApiResponse.error(400, 'Class with same name, section and academic year already exists')
    );
  }
  
  // Validate class teacher if provided
  if (classTeacher) {
    const teacherExists = await User.findOne({
      _id: classTeacher,
      userType: 'Teacher',
      isActive: true
    });
    
    if (!teacherExists) {
      return res.status(400).json(ApiResponse.error(400, 'Class teacher not found or inactive'));
    }
  }
  
  const newClass = await Class.create({
    className,
    section,
    academicYear,
    classTeacher: classTeacher || null,
    subjects: subjects || [],
    capacity: capacity || 40,
    roomNumber: roomNumber || '',
    schedule: schedule || '',
    isActive: true
  });
  
  res.status(201).json(
    ApiResponse.created('Class created successfully', newClass)
  );
});

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private (Admin)
export const updateClass = asyncHandler(async (req, res) => {
  const { 
    className, 
    section, 
    academicYear, 
    classTeacher, 
    subjects,
    capacity,
    roomNumber,
    schedule,
    isActive 
  } = req.body;
  
  const classData = await Class.findById(req.params.id);
  
  if (!classData) {
    return res.status(404).json(ApiResponse.error(404, 'Class not found'));
  }
  
  // Check if updating would create duplicate
  if (className && section && academicYear) {
    const duplicate = await Class.findOne({
      _id: { $ne: req.params.id },
      className,
      section,
      academicYear
    });
    
    if (duplicate) {
      return res.status(400).json(
        ApiResponse.error(400, 'Another class with same name, section and academic year already exists')
      );
    }
  }
  
  // Update class data
  if (className !== undefined) classData.className = className;
  if (section !== undefined) classData.section = section;
  if (academicYear !== undefined) classData.academicYear = academicYear;
  if (classTeacher !== undefined) classData.classTeacher = classTeacher;
  if (subjects !== undefined) classData.subjects = subjects;
  if (capacity !== undefined) classData.capacity = capacity;
  if (roomNumber !== undefined) classData.roomNumber = roomNumber;
  if (schedule !== undefined) classData.schedule = schedule;
  if (isActive !== undefined) classData.isActive = isActive;
  
  await classData.save();
  
  res.status(200).json(
    ApiResponse.success('Class updated successfully', classData)
  );
});

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private (Admin)
export const deleteClass = asyncHandler(async (req, res) => {
  const classData = await Class.findById(req.params.id);
  
  if (!classData) {
    return res.status(404).json(ApiResponse.error(404, 'Class not found'));
  }
  
  // Check if class has students
  const studentCount = await User.countDocuments({
    userType: 'Student',
    class: req.params.id,
    isActive: true
  });
  
  if (studentCount > 0) {
    return res.status(400).json(
      ApiResponse.error(400, 'Cannot delete class with active students. Reassign students first.')
    );
  }
  
  // Soft delete - set isActive to false
  classData.isActive = false;
  await classData.save();
  
  res.status(200).json(ApiResponse.success('Class deactivated successfully'));
});

// @desc    Get all teachers for dropdown
// @route   GET /api/classes/teachers
// @access  Private (Admin/Teacher)
export const getAllTeachers = asyncHandler(async (req, res) => {
  const teachers = await User.find({ 
    userType: 'Teacher',
    isActive: true 
  })
    .select('firstName lastName email')
    .sort({ firstName: 1, lastName: 1 });
  
  res.status(200).json(
    ApiResponse.success('Teachers retrieved successfully', teachers)
  );
});