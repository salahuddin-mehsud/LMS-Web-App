import { body } from 'express-validator';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Teacher from '../models/Teacher.js';

export const validateCreateResult = [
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
    
    body('subject')
        .notEmpty()
        .withMessage('Subject ID is required')
        .custom(async (subjectId) => {
            const subject = await Subject.findById(subjectId);
            if (!subject) {
                throw new Error('Subject not found');
            }
            return true;
        }),
    
    body('examType')
        .isIn(['mid-term', 'final', 'quiz', 'assignment', 'project'])
        .withMessage('Invalid exam type'),
    
    body('examDate')
        .isISO8601()
        .withMessage('Valid exam date is required'),
    
    body('totalMarks')
        .isFloat({ min: 0 })
        .withMessage('Total marks must be a positive number'),
    
    body('obtainedMarks')
        .isFloat({ min: 0 })
        .withMessage('Obtained marks must be a positive number')
        .custom((obtainedMarks, { req }) => {
            if (obtainedMarks > req.body.totalMarks) {
                throw new Error('Obtained marks cannot exceed total marks');
            }
            return true;
        }),
    
    body('evaluatedBy')
        .optional()
        .custom(async (teacherId) => {
            if (teacherId) {
                const teacher = await Teacher.findById(teacherId);
                if (!teacher) {
                    throw new Error('Teacher not found');
                }
            }
            return true;
        }),
    
    body('remarks')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Remarks cannot exceed 500 characters')
];

export const validateUpdateResult = [
    body('obtainedMarks')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Obtained marks must be a positive number'),
    
    body('remarks')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Remarks cannot exceed 500 characters'),
    
    body('isPublished')
        .optional()
        .isBoolean()
        .withMessage('isPublished must be a boolean value')
];

export const validateBulkResults = [
    body('results')
        .isArray({ min: 1 })
        .withMessage('Results data is required as an array'),
    
    body('results.*.student')
        .notEmpty()
        .withMessage('Student ID is required for each record'),
    
    body('results.*.subject')
        .notEmpty()
        .withMessage('Subject ID is required for each record'),
    
    body('results.*.examType')
        .isIn(['mid-term', 'final', 'quiz', 'assignment', 'project'])
        .withMessage('Invalid exam type'),
    
    body('results.*.totalMarks')
        .isFloat({ min: 0 })
        .withMessage('Total marks must be a positive number'),
    
    body('results.*.obtainedMarks')
        .isFloat({ min: 0 })
        .withMessage('Obtained marks must be a positive number'),
    
    body('results.*.examDate')
        .isISO8601()
        .withMessage('Valid exam date is required')
];