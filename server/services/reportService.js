import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Attendance from '../models/Attendance.js';
import Result from '../models/Result.js';
import Class from '../models/Class.js';
import { ATTENDANCE_STATUS } from '../config/constants.js';

class ReportService {
    // Generate student attendance report
    static async generateStudentAttendanceReport(studentId, startDate, endDate) {
        try {
            const student = await Student.findById(studentId);
            if (!student) {
                throw new Error('Student not found');
            }

            const attendance = await Attendance.find({
                student: studentId,
                date: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }).sort({ date: 1 });

            const totalDays = attendance.length;
            const presentDays = attendance.filter(a => a.status === ATTENDANCE_STATUS.PRESENT).length;
            const absentDays = attendance.filter(a => a.status === ATTENDANCE_STATUS.ABSENT).length;
            const lateDays = attendance.filter(a => a.status === ATTENDANCE_STATUS.LATE).length;
            const excusedDays = attendance.filter(a => a.status === ATTENDANCE_STATUS.EXCUSED).length;

            const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

            return {
                student: {
                    id: student._id,
                    name: `${student.firstName} ${student.lastName}`,
                    studentId: student.studentId,
                    class: student.class
                },
                period: {
                    startDate,
                    endDate,
                    totalDays
                },
                summary: {
                    presentDays,
                    absentDays,
                    lateDays,
                    excusedDays,
                    attendanceRate: attendanceRate.toFixed(2) + '%'
                },
                detailedAttendance: attendance.map(a => ({
                    date: a.date,
                    status: a.status,
                    session: a.session,
                    lateMinutes: a.lateMinutes,
                    isExcused: a.isExcused,
                    excuseReason: a.excuseReason,
                    remarks: a.remarks
                }))
            };
        } catch (error) {
            console.error('Attendance report generation error:', error);
            throw new Error(`Failed to generate attendance report: ${error.message}`);
        }
    }

    // Generate class attendance report
    static async generateClassAttendanceReport(classId, date) {
        try {
            const classData = await Class.findById(classId).populate('students');
            if (!classData) {
                throw new Error('Class not found');
            }

            const attendance = await Attendance.find({
                class: classId,
                date: new Date(date)
            }).populate('student', 'firstName lastName studentId rollNumber');

            const students = await Student.find({ class: classId, isActive: true });
            
            const attendanceMap = new Map();
            attendance.forEach(a => {
                attendanceMap.set(a.student._id.toString(), a);
            });

            const report = students.map(student => {
                const studentAttendance = attendanceMap.get(student._id.toString());
                return {
                    studentId: student.studentId,
                    name: `${student.firstName} ${student.lastName}`,
                    rollNumber: student.rollNumber,
                    status: studentAttendance ? studentAttendance.status : ATTENDANCE_STATUS.ABSENT,
                    lateMinutes: studentAttendance ? studentAttendance.lateMinutes : 0,
                    isExcused: studentAttendance ? studentAttendance.isExcused : false,
                    remarks: studentAttendance ? studentAttendance.remarks : ''
                };
            });

            const presentCount = report.filter(s => s.status === ATTENDANCE_STATUS.PRESENT).length;
            const absentCount = report.filter(s => s.status === ATTENDANCE_STATUS.ABSENT).length;
            const lateCount = report.filter(s => s.status === ATTENDANCE_STATUS.LATE).length;
            const excusedCount = report.filter(s => s.status === ATTENDANCE_STATUS.EXCUSED).length;
            const attendanceRate = students.length > 0 ? (presentCount / students.length) * 100 : 0;

            return {
                class: {
                    id: classData._id,
                    name: classData.className,
                    section: classData.section,
                    totalStudents: students.length
                },
                date,
                summary: {
                    presentCount,
                    absentCount,
                    lateCount,
                    excusedCount,
                    attendanceRate: attendanceRate.toFixed(2) + '%'
                },
                attendance: report
            };
        } catch (error) {
            console.error('Class attendance report error:', error);
            throw new Error(`Failed to generate class attendance report: ${error.message}`);
        }
    }

    // Generate student result report
    static async generateStudentResultReport(studentId, examType = null) {
        try {
            const student = await Student.findById(studentId);
            if (!student) {
                throw new Error('Student not found');
            }

            const query = { student: studentId };
            if (examType) {
                query.examType = examType;
            }

            const results = await Result.find(query)
                .populate('subject', 'subjectName subjectCode')
                .populate('evaluatedBy', 'firstName lastName')
                .sort({ examDate: -1 });

            if (results.length === 0) {
                return {
                    student: {
                        id: student._id,
                        name: `${student.firstName} ${student.lastName}`,
                        studentId: student.studentId
                    },
                    message: 'No results found'
                };
            }

            // Group by exam type
            const groupedResults = {};
            results.forEach(result => {
                if (!groupedResults[result.examType]) {
                    groupedResults[result.examType] = [];
                }
                groupedResults[result.examType].push(result);
            });

            // Calculate overall statistics
            const totalResults = results.length;
            const totalMarks = results.reduce((sum, r) => sum + r.totalMarks, 0);
            const obtainedMarks = results.reduce((sum, r) => sum + r.obtainedMarks, 0);
            const overallPercentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

            // Calculate grade distribution
            const gradeDistribution = {};
            results.forEach(result => {
                gradeDistribution[result.grade] = (gradeDistribution[result.grade] || 0) + 1;
            });

            return {
                student: {
                    id: student._id,
                    name: `${student.firstName} ${student.lastName}`,
                    studentId: student.studentId,
                    class: student.class
                },
                summary: {
                    totalResults,
                    totalMarks,
                    obtainedMarks,
                    overallPercentage: overallPercentage.toFixed(2),
                    gradeDistribution
                },
                resultsByExamType: groupedResults,
                allResults: results.map(r => ({
                    subject: r.subject.subjectName,
                    subjectCode: r.subject.subjectCode,
                    examType: r.examType,
                    examDate: r.examDate,
                    totalMarks: r.totalMarks,
                    obtainedMarks: r.obtainedMarks,
                    percentage: r.percentage,
                    grade: r.grade,
                    evaluatedBy: r.evaluatedBy ? `${r.evaluatedBy.firstName} ${r.evaluatedBy.lastName}` : null,
                    remarks: r.remarks
                }))
            };
        } catch (error) {
            console.error('Result report generation error:', error);
            throw new Error(`Failed to generate result report: ${error.message}`);
        }
    }

    // Generate class performance report
    static async generateClassPerformanceReport(classId, examType) {
        try {
            const classData = await Class.findById(classId);
            if (!classData) {
                throw new Error('Class not found');
            }

            const students = await Student.find({ class: classId, isActive: true });
            const studentIds = students.map(s => s._id);

            const results = await Result.find({
                student: { $in: studentIds },
                examType
            }).populate('student', 'firstName lastName studentId rollNumber')
              .populate('subject', 'subjectName');

            // Group results by subject
            const subjectPerformance = {};
            results.forEach(result => {
                const subjectId = result.subject._id.toString();
                if (!subjectPerformance[subjectId]) {
                    subjectPerformance[subjectId] = {
                        subject: result.subject.subjectName,
                        totalStudents: 0,
                        totalMarks: 0,
                        totalObtained: 0,
                        students: []
                    };
                }

                subjectPerformance[subjectId].totalStudents++;
                subjectPerformance[subjectId].totalMarks += result.totalMarks;
                subjectPerformance[subjectId].totalObtained += result.obtainedMarks;
                
                subjectPerformance[subjectId].students.push({
                    studentId: result.student.studentId,
                    name: `${result.student.firstName} ${result.student.lastName}`,
                    rollNumber: result.student.rollNumber,
                    obtainedMarks: result.obtainedMarks,
                    totalMarks: result.totalMarks,
                    percentage: result.percentage,
                    grade: result.grade
                });
            });

            // Calculate class average for each subject
            const subjectAverages = Object.keys(subjectPerformance).map(subjectId => {
                const subject = subjectPerformance[subjectId];
                const average = subject.totalStudents > 0 ? 
                    (subject.totalObtained / subject.totalMarks) * 100 : 0;
                
                return {
                    subject: subject.subject,
                    averagePercentage: average.toFixed(2),
                    totalStudents: subject.totalStudents,
                    topPerformer: subject.students.reduce((top, current) => 
                        (current.percentage > top.percentage ? current : top), 
                        { percentage: 0 }
                    )
                };
            });

            return {
                class: {
                    id: classData._id,
                    name: classData.className,
                    section: classData.section,
                    totalStudents: students.length
                },
                examType,
                subjectPerformance,
                subjectAverages,
                summary: {
                    totalStudents: students.length,
                    studentsWithResults: new Set(results.map(r => r.student._id.toString())).size,
                    averageClassPerformance: subjectAverages.reduce((sum, sub) => 
                        sum + parseFloat(sub.averagePercentage), 0) / subjectAverages.length || 0
                }
            };
        } catch (error) {
            console.error('Class performance report error:', error);
            throw new Error(`Failed to generate class performance report: ${error.message}`);
        }
    }

    // Generate school statistics report
    static async generateSchoolStatistics() {
        try {
            const [
                totalStudents,
                totalTeachers,
                totalClasses,
                activeStudents,
                activeTeachers,
                todayAttendance,
                recentResults
            ] = await Promise.all([
                Student.countDocuments(),
                Teacher.countDocuments(),
                Class.countDocuments(),
                Student.countDocuments({ isActive: true }),
                Teacher.countDocuments({ isActive: true }),
                Attendance.countDocuments({ 
                    date: { 
                        $gte: new Date().setHours(0,0,0,0),
                        $lt: new Date().setHours(23,59,59,999)
                    },
                    status: ATTENDANCE_STATUS.PRESENT
                }),
                Result.countDocuments({ 
                    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                })
            ]);

            // Get class-wise student distribution
            const classDistribution = await Student.aggregate([
                { $match: { isActive: true } },
                { $group: { _id: "$class", count: { $sum: 1 } } },
                { $lookup: {
                    from: 'classes',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'classInfo'
                }},
                { $unwind: '$classInfo' },
                { $project: {
                    className: '$classInfo.className',
                    section: '$classInfo.section',
                    studentCount: '$count'
                }}
            ]);

            // Get monthly attendance trend (last 6 months)
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

            const monthlyAttendance = await Attendance.aggregate([
                { $match: { date: { $gte: sixMonthsAgo } } },
                { $group: {
                    _id: { 
                        year: { $year: "$date" },
                        month: { $month: "$date" }
                    },
                    total: { $sum: 1 },
                    present: { 
                        $sum: { $cond: [{ $eq: ["$status", ATTENDANCE_STATUS.PRESENT] }, 1, 0] }
                    }
                }},
                { $sort: { "_id.year": 1, "_id.month": 1 } },
                { $project: {
                    month: { $concat: [
                        { $toString: "$_id.year" },
                        "-",
                        { $toString: "$_id.month" }
                    ]},
                    total: 1,
                    present: 1,
                    attendanceRate: { $multiply: [
                        { $divide: ["$present", "$total"] },
                        100
                    ]}
                }}
            ]);

            return {
                summary: {
                    totalStudents,
                    totalTeachers,
                    totalClasses,
                    activeStudents,
                    activeTeachers,
                    studentActivationRate: totalStudents > 0 ? 
                        (activeStudents / totalStudents) * 100 : 0,
                    teacherActivationRate: totalTeachers > 0 ? 
                        (activeTeachers / totalTeachers) * 100 : 0,
                    todayAttendance,
                    recentResultsAdded: recentResults
                },
                classDistribution,
                monthlyAttendanceTrend: monthlyAttendance,
                timestamp: new Date()
            };
        } catch (error) {
            console.error('School statistics generation error:', error);
            throw new Error(`Failed to generate school statistics: ${error.message}`);
        }
    }
}

export default ReportService;