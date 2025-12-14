import Result from '../models/Result.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import Class from '../models/Class.js';




// In your addResult function, add more error handling:
export const addResult = asyncHandler(async (req, res) => {
  const { student, examType, examName, subject, marksObtained, totalMarks, remarks } = req.body;
  
  console.log('Adding result for student:', student);
  
  try {
    // Find the student
    const studentExists = await User.findById(student);
    
    if (!studentExists) {
      return res.status(404).json(ApiResponse.error(404, 'Student not found'));
    }
    
    if (studentExists.userType !== 'Student') {
      return res.status(400).json(ApiResponse.error(400, 'Selected user is not a student'));
    }
    
    let classId = studentExists.class;
    
    // If student doesn't have a class, assign a default one
    if (!classId) {
      console.log('Student has no class assigned, looking for default class...');
      
      // Find first active class
      const defaultClass = await Class.findOne({ isActive: true });
      
      if (!defaultClass) {
        return res.status(400).json(
          ApiResponse.error(400, 'Student has no class assigned and no active class exists. Please assign a class to the student first.')
        );
      }
      
      // Assign the class to student
      studentExists.class = defaultClass._id;
      await studentExists.save();
      classId = defaultClass._id;
      
      // Update class strength
      defaultClass.currentStrength += 1;
      await defaultClass.save();
      
      console.log(`Assigned default class ${defaultClass.className} to student ${studentExists.firstName}`);
    }
    
    // Convert to numbers
    const marks = Number(marksObtained);
    const total = Number(totalMarks);
    
    // Validate marks
    if (isNaN(marks) || isNaN(total)) {
      return res.status(400).json(ApiResponse.error(400, 'Marks must be valid numbers'));
    }
    
    if (marks > total) {
      return res.status(400).json(ApiResponse.error(400, 'Marks obtained cannot be greater than total marks'));
    }
    
    // Create the result
    const result = await Result.create({
      student,
      class: classId,
      examType,
      examName,
      subject,
      marksObtained: marks,
      totalMarks: total,
      remarks,
      teacher: req.user.id
    });
    
    res.status(201).json(ApiResponse.created('Result added successfully', result));
  } catch (error) {
    console.error('Error adding result:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json(ApiResponse.error(400, errors.join(', ')));
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json(ApiResponse.error(400, 'Duplicate result entry'));
    }
    
    res.status(500).json(ApiResponse.error(500, 'Server error while adding result'));
  }
});


export const getStudentResults = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const { subject, examType, published } = req.query;
  
  let query = { student: studentId };
  
  if (subject) {
    query.subject = subject;
  }
  
  if (examType) {
    query.examType = examType;
  }
  
  if (published !== undefined) {
    query.published = published === 'true';
  }
  
  const results = await Result.find(query)
    .populate('student', 'firstName lastName admissionNumber')
    .populate('teacher', 'firstName lastName')
    .sort({ createdAt: -1 });
  
  // Calculate overall performance
  const performance = {
    totalExams: results.length,
    totalMarks: results.reduce((sum, r) => sum + r.totalMarks, 0),
    obtainedMarks: results.reduce((sum, r) => sum + r.marksObtained, 0),
    averagePercentage: results.length > 0 
      ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length 
      : 0
  };
  
  res.status(200).json(
    ApiResponse.success('Student results retrieved', {
      results,
      performance
    })
  );
});

// @desc    Get results by class
// @route   GET /api/results/class/:classId
// @access  Private (Teacher/Admin)
export const getClassResults = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const { subject, examType, published } = req.query;
  
  let query = { class: classId };
  
  if (subject) {
    query.subject = subject;
  }
  
  if (examType) {
    query.examType = examType;
  }
  
  if (published !== undefined) {
    query.published = published === 'true';
  }
  
  const results = await Result.find(query)
    .populate('student', 'firstName lastName admissionNumber')
    .populate('teacher', 'firstName lastName')
    .sort({ createdAt: -1 });
  
  res.status(200).json(ApiResponse.success('Class results retrieved', results));
});

// @desc    Update result
// @route   PUT /api/results/:id
// @access  Private (Teacher/Admin)
export const updateResult = asyncHandler(async (req, res) => {
  const { marksObtained, totalMarks, remarks, published } = req.body;
  
  const result = await Result.findById(req.params.id);
  
  if (!result) {
    return res.status(404).json(ApiResponse.error(404, 'Result not found'));
  }
  
  if (marksObtained !== undefined) result.marksObtained = marksObtained;
  if (totalMarks !== undefined) result.totalMarks = totalMarks;
  if (remarks !== undefined) result.remarks = remarks;
  if (published !== undefined) {
    result.published = published;
    if (published && !result.publishedDate) {
      result.publishedDate = new Date();
    }
  }
  
  await result.save();
  
  res.status(200).json(ApiResponse.success('Result updated successfully', result));
});

// @desc    Delete result
// @route   DELETE /api/results/:id
// @access  Private (Admin)
export const deleteResult = asyncHandler(async (req, res) => {
  const result = await Result.findById(req.params.id);
  
  if (!result) {
    return res.status(404).json(ApiResponse.error(404, 'Result not found'));
  }
  
  await result.deleteOne();
  
  res.status(200).json(ApiResponse.success('Result deleted successfully'));
});

// @desc    Publish results
// @route   PUT /api/results/publish/:examName
// @access  Private (Admin)
export const publishResults = asyncHandler(async (req, res) => {
  const { examName } = req.params;
  
  const result = await Result.updateMany(
    { examName, published: false },
    { 
      $set: { 
        published: true,
        publishedDate: new Date()
      }
    }
  );
  
  res.status(200).json(
    ApiResponse.success(`${result.modifiedCount} results published successfully`)
  );
});

// @desc    Get result analytics
// @route   GET /api/results/analytics
// @access  Private (Admin/Teacher)
export const getResultAnalytics = asyncHandler(async (req, res) => {
  const { class: classId, subject, examType } = req.query;
  
  let matchStage = {};
  
  if (classId) matchStage.class = classId;
  if (subject) matchStage.subject = subject;
  if (examType) matchStage.examType = examType;
  
  const analytics = await Result.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$subject',
        totalStudents: { $addToSet: '$student' },
        averagePercentage: { $avg: '$percentage' },
        highestPercentage: { $max: '$percentage' },
        lowestPercentage: { $min: '$percentage' },
        totalExams: { $sum: 1 }
      }
    },
    {
      $project: {
        subject: '$_id',
        totalStudents: { $size: '$totalStudents' },
        averagePercentage: { $round: ['$averagePercentage', 2] },
        highestPercentage: { $round: ['$highestPercentage', 2] },
        lowestPercentage: { $round: ['$lowestPercentage', 2] },
        totalExams: 1,
        _id: 0
      }
    }
  ]);
  
  res.status(200).json(ApiResponse.success('Result analytics retrieved', analytics));
});

// @desc    Get all results (with filters)
// @route   GET /api/results
// @access  Private (Teacher/Admin)
export const getAllResults = asyncHandler(async (req, res) => {
  const { student, class: classId, subject, examType, published, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  // Apply filters
  if (student) {
    query.student = student;
  }
  
  if (classId) {
    query.class = classId;
  }
  
  if (subject) {
    query.subject = subject;
  }
  
  if (examType) {
    query.examType = examType;
  }
  
  if (published !== undefined) {
    query.published = published === 'true';
  }
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;
  
  const results = await Result.find(query)
    .populate('student', 'firstName lastName admissionNumber')
    .populate('class', 'className section')
    .populate('teacher', 'firstName lastName')
    .skip(skip)
    .limit(limitNum)
    .sort({ createdAt: -1 });
    
  const total = await Result.countDocuments(query);
  
  res.status(200).json(
    ApiResponse.success('Results retrieved successfully', {
      results,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalResults: total,
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1
      }
    })
  );
});