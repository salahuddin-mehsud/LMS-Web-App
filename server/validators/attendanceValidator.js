import { body } from 'express-validator';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Class from '../models/Class.js';

export const validateMarkAttendance = [
    body('student')
        .notEmpty()
        .withMessage('Student ID is required')
        .custom(async (studentId) => {
            const student = await Student.findById(studentId);
            if (!student) {
                throw new Error('Student not found');
            }
            return true;
        }),
    
    body('date')
        .isISO8601()
        .withMessage('Valid date is required')
        .custom((date) => {
            const inputDate = new Date(date);
            const today = new Date();
            
            // Allow attendance for today or past dates, not future dates
            if (inputDate > today) {
                throw new Error('Attendance cannot be marked for future dates');
            }
            return true;
        }),
    
    body('status')
        .isIn(['present', 'absent', 'late', 'excused'])
        .withMessage('Invalid attendance status'),
    
    body('markedBy')
        .notEmpty()
        .withMessage('Teacher ID is required')
        .custom(async (teacherId) => {
            const teacher = await Teacher.findById(teacherId);
            if (!teacher) {
                throw new Error('Teacher not found');
            }
            return true;
        }),
    
    body('session')
        .optional()
        .isIn(['morning', 'afternoon', 'full-day'])
        .withMessage('Session must be morning, afternoon, or full-day'),
    
    body('lateMinutes')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Late minutes must be a positive integer'),
    
    body('isExcused')
        .optional()
        .isBoolean()
        .withMessage('isExcused must be a boolean value'),
    
    body('excuseReason')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Excuse reason cannot exceed 500 characters'),
    
    body('remarks')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Remarks cannot exceed 500 characters')
];

export const validateBulkAttendance = [
    body('class')
        .notEmpty()
        .withMessage('Class ID is required')
        .custom(async (classId) => {
            const classExists = await Class.findById(classId);
            if (!classExists) {
                throw new Error('Class not found');
            }
            return true;
        }),
    
    body('date')
        .isISO8601()
        .withMessage('Valid date is required'),
    
    body('session')
        .isIn(['morning', 'afternoon', 'full-day'])
        .withMessage('Session must be morning, afternoon, or full-day'),
    
    body('markedBy')
        .notEmpty()
        .withMessage('Teacher ID is required'),
    
    body('attendance')
        .isArray({ min: 1 })
        .withMessage('Attendance data is required as an array'),
    
    body('attendance.*.student')
        .notEmpty()
        .withMessage('Student ID is required for each record'),
    
    body('attendance.*.status')
        .isIn(['present', 'absent', 'late', 'excused'])
        .withMessage('Invalid attendance status'),
    
    body('attendance.*.remarks')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Remarks cannot exceed 200 characters')
];

export const validateUpdateAttendance = [
    body('status')
        .optional()
        .isIn(['present', 'absent', 'late', 'excused'])
        .withMessage('Invalid attendance status'),
    
    body('lateMinutes')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Late minutes must be a positive integer'),
    
    body('isExcused')
        .optional()
        .isBoolean()
        .withMessage('isExcused must be a boolean value'),
    
    body('excuseReason')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Excuse reason cannot exceed 500 characters'),
    
    body('remarks')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Remarks cannot exceed 500 characters')
];