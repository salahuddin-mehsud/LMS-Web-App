import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

// @desc    Mark attendance
// @route   POST /api/attendance
// @access  Private (Teacher/Admin)
export const markAttendance = asyncHandler(async (req, res) => {
  const { student, date, status, subject, remarks } = req.body;
  
  // Validate required fields
  if (!student || !date || !subject) {
    return res.status(400).json(
      ApiResponse.error(400, 'Student, date, and subject are required')
    );
  }
  
  // Check if student exists
  const studentExists = await User.findOne({
    _id: student,
    userType: 'Student',
    isActive: true
  });
  
  if (!studentExists) {
    return res.status(404).json(ApiResponse.error(404, 'Student not found'));
  }
  
  // Parse the date to start of day
  const attendanceDate = new Date(date);
  attendanceDate.setHours(0, 0, 0, 0);
  
  // Check if attendance already marked for this date and subject
  const existingAttendance = await Attendance.checkIfAttendanceExists(
    student, 
    attendanceDate, 
    subject
  );
  
  if (existingAttendance) {
    return res.status(400).json(
      ApiResponse.error(400, `Attendance already marked for ${subject} on this date`)
    );
  }
  
  const attendance = await Attendance.create({
    student,
    class: studentExists.class,
    date: attendanceDate,
    status,
    subject,
    remarks: remarks || '',
    teacher: req.user.id
  });
  
  res.status(201).json(ApiResponse.created('Attendance marked successfully', attendance));
});

// @desc    Mark bulk attendance
// @route   POST /api/attendance/bulk
// @access  Private (Teacher/Admin)
export const markBulkAttendance = asyncHandler(async (req, res) => {
  const { date, class: classId, attendances } = req.body;
  
  if (!date || !attendances || !Array.isArray(attendances)) {
    return res.status(400).json(
      ApiResponse.error(400, 'Date and attendances array are required')
    );
  }
  
  const attendanceDate = new Date(date);
  attendanceDate.setHours(0, 0, 0, 0);
  
  const results = {
    success: [],
    failed: []
  };
  
  for (const att of attendances) {
    try {
      // Validate required fields for each attendance
      if (!att.student || !att.subject) {
        results.failed.push({
          student: att.student,
          error: 'Student and subject are required'
        });
        continue;
      }
      
      // Check if attendance already exists
      const existing = await Attendance.checkIfAttendanceExists(
        att.student,
        attendanceDate,
        att.subject
      );
      
      if (existing) {
        results.failed.push({
          student: att.student,
          error: `Attendance already exists for ${att.subject}`
        });
        continue;
      }
      
      // Get student info
      const studentExists = await User.findById(att.student);
      if (!studentExists) {
        results.failed.push({
          student: att.student,
          error: 'Student not found'
        });
        continue;
      }
      
      const attendance = await Attendance.create({
        student: att.student,
        class: classId || studentExists.class,
        date: attendanceDate,
        status: att.status || 'present',
        subject: att.subject,
        remarks: att.remarks || '',
        teacher: req.user.id
      });
      
      results.success.push({
        student: att.student,
        attendanceId: attendance._id
      });
    } catch (error) {
      results.failed.push({
        student: att.student,
        error: error.message
      });
    }
  }
  
  res.status(200).json(
    ApiResponse.success('Bulk attendance completed', results)
  );
});

// @desc    Get attendance by date
// @route   GET /api/attendance
// @access  Private (Teacher/Admin)
export const getAttendanceByDate = asyncHandler(async (req, res) => {
  const { date, class: classId, subject } = req.query;
  
  let query = {};
  
  // Date filter - get all attendances for the day
  if (date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    query.date = {
      $gte: startDate,
      $lte: endDate
    };
  }
  
  // Class filter
  if (classId) {
    query.class = classId;
  }
  
  // Subject filter
  if (subject) {
    query.subject = subject;
  }
  
  const attendance = await Attendance.find(query)
    .populate({
      path: 'student',
      select: 'firstName lastName admissionNumber class',
      populate: {
        path: 'class',
        select: 'className section'
      }
    })
    .populate('class', 'className section')
    .populate('teacher', 'firstName lastName')
    .sort({ date: -1, subject: 1 });
  
  // Group by student for better display
  const groupedAttendance = attendance.reduce((acc, record) => {
    const studentId = record.student._id.toString();
    if (!acc[studentId]) {
      acc[studentId] = {
        student: record.student,
        attendances: []
      };
    }
    acc[studentId].attendances.push(record);
    return acc;
  }, {});
  
  res.status(200).json(ApiResponse.success('Attendance retrieved by date', {
    raw: attendance,
    grouped: Object.values(groupedAttendance),
    summary: {
      total: attendance.length,
      byStatus: attendance.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      }, {}),
      bySubject: attendance.reduce((acc, a) => {
        acc[a.subject] = (acc[a.subject] || 0) + 1;
        return acc;
      }, {})
    }
  }));
});

// @desc    Get attendance by student
// @route   GET /api/attendance/student/:studentId
// @access  Private (Teacher/Admin/Student)
export const getStudentAttendance = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const { startDate, endDate, subject } = req.query;
  
  let query = { student: studentId };
  
  // Date range filter
  if (startDate && endDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    query.date = {
      $gte: start,
      $lte: end
    };
  }
  
  // Subject filter
  if (subject) {
    query.subject = subject;
  }
  
  const attendance = await Attendance.find(query)
    .populate('student', 'firstName lastName admissionNumber')
    .populate('teacher', 'firstName lastName')
    .populate('class', 'className section')
    .sort({ date: -1, subject: 1 });
  
  // Calculate attendance summary
  const summary = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'present').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    late: attendance.filter(a => a.status === 'late').length,
    excused: attendance.filter(a => a.status === 'excused').length,
    bySubject: attendance.reduce((acc, a) => {
      if (!acc[a.subject]) {
        acc[a.subject] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0
        };
      }
      acc[a.subject].total++;
      acc[a.subject][a.status]++;
      return acc;
    }, {})
  };
  
  res.status(200).json(
    ApiResponse.success('Attendance retrieved', {
      attendance,
      summary
    })
  );
});

// @desc    Get attendance by class
// @route   GET /api/attendance/class/:classId
// @access  Private (Teacher/Admin)
export const getClassAttendance = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const { date, subject } = req.query;
  
  let query = { class: classId };
  
  if (date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    query.date = {
      $gte: startDate,
      $lte: endDate
    };
  }
  
  if (subject) {
    query.subject = subject;
  }
  
  const attendance = await Attendance.find(query)
    .populate('student', 'firstName lastName admissionNumber')
    .populate('teacher', 'firstName lastName')
    .sort({ date: -1, subject: 1 });
  
  res.status(200).json(ApiResponse.success('Class attendance retrieved', attendance));
});

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private (Teacher/Admin)
export const updateAttendance = asyncHandler(async (req, res) => {
  const { status, subject, remarks } = req.body;
  
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    return res.status(404).json(ApiResponse.error(404, 'Attendance record not found'));
  }
  
  // Check if updating subject would create a duplicate
  if (subject && subject !== attendance.subject) {
    const existing = await Attendance.checkIfAttendanceExists(
      attendance.student,
      attendance.date,
      subject
    );
    
    if (existing && existing._id.toString() !== attendance._id.toString()) {
      return res.status(400).json(
        ApiResponse.error(400, `Attendance already marked for ${subject} on this date`)
      );
    }
  }
  
  attendance.status = status || attendance.status;
  attendance.subject = subject || attendance.subject;
  attendance.remarks = remarks || attendance.remarks;
  
  await attendance.save();
  
  res.status(200).json(ApiResponse.success('Attendance updated successfully', attendance));
});

// @desc    Delete attendance
// @route   DELETE /api/attendance/:id
// @access  Private (Admin)
export const deleteAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    return res.status(404).json(ApiResponse.error(404, 'Attendance record not found'));
  }
  
  await attendance.deleteOne();
  
  res.status(200).json(ApiResponse.success('Attendance record deleted'));
});

// @desc    Get attendance report
// @route   GET /api/attendance/report
// @access  Private (Admin)
export const getAttendanceReport = asyncHandler(async (req, res) => {
  const { startDate, endDate, class: classId, subject } = req.query;
  
  let matchStage = {};
  
  if (startDate && endDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    matchStage.date = {
      $gte: start,
      $lte: end
    };
  }
  
  if (classId) {
    matchStage.class = classId;
  }
  
  if (subject) {
    matchStage.subject = subject;
  }
  
  const report = await Attendance.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          student: '$student',
          status: '$status',
          subject: '$subject'
        },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: {
          student: '$_id.student',
          subject: '$_id.subject'
        },
        attendance: {
          $push: {
            status: '$_id.status',
            count: '$count'
          }
        },
        total: { $sum: '$count' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id.student',
        foreignField: '_id',
        as: 'student'
      }
    },
    { $unwind: '$student' },
    {
      $project: {
        student: {
          _id: '$student._id',
          name: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
          admissionNumber: '$student.admissionNumber'
        },
        subject: '$_id.subject',
        attendance: 1,
        total: 1
      }
    }
  ]);
  
  res.status(200).json(ApiResponse.success('Attendance report generated', report));
});