import { body } from 'express-validator';
import Student from '../models/Student.js';
import Class from '../models/Class.js';

export const validateCreateStudent = [
    body('studentId')
        .notEmpty()
        .withMessage('Student ID is required')
        .custom(async (studentId) => {
            const student = await Student.findOne({ studentId });
            if (student) {
                throw new Error('Student ID already in use');
            }
            return true;
        })
        .toUpperCase(),
    
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .custom(async (email) => {
            const user = await Student.findOne({ email });
            if (user) {
                throw new Error('Email already in use');
            }
            return true;
        })
        .normalizeEmail(),
    
    body('firstName')
        .notEmpty()
        .withMessage('First name is required')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters'),
    
    body('lastName')
        .notEmpty()
        .withMessage('Last name is required')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters'),
    
    body('admissionDate')
        .isISO8601()
        .withMessage('Valid admission date is required'),
    
    body('class')
        .notEmpty()
        .withMessage('Class is required')
        .custom(async (classId) => {
            const classExists = await Class.findById(classId);
            if (!classExists) {
                throw new Error('Class not found');
            }
            return true;
        }),
    
    body('rollNumber')
        .isInt({ min: 1 })
        .withMessage('Roll number must be a positive integer')
        .custom(async (rollNumber, { req }) => {
            const existingStudent = await Student.findOne({
                class: req.body.class,
                rollNumber: rollNumber
            });
            if (existingStudent) {
                throw new Error('Roll number already exists in this class');
            }
            return true;
        }),
    
    body('parentName')
        .notEmpty()
        .withMessage('Parent/Guardian name is required')
        .trim(),
    
    body('parentPhone')
        .notEmpty()
        .withMessage('Parent/Guardian phone is required')
        .trim()
        .matches(/^[+]?[1-9][0-9]{7,14}$/)
        .withMessage('Please provide a valid phone number'),
    
    body('parentEmail')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email for parent')
        .normalizeEmail(),
    
    body('dateOfBirth')
        .optional()
        .isISO8601()
        .withMessage('Valid date of birth is required'),
    
    body('gender')
        .optional()
        .isIn(['male', 'female', 'other'])
        .withMessage('Gender must be male, female, or other'),
    
    body('address.street').optional().trim(),
    body('address.city').optional().trim(),
    body('address.state').optional().trim(),
    body('address.zipCode').optional().trim(),
    body('address.country').optional().trim(),
    
    body('bloodGroup')
        .optional()
        .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
        .withMessage('Invalid blood group'),
    
    body('medicalConditions')
        .optional()
        .isArray()
        .withMessage('Medical conditions must be an array'),
    
    body('allergies')
        .optional()
        .isArray()
        .withMessage('Allergies must be an array')
];

export const validateUpdateStudent = [
    body('email')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    body('firstName')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters'),
    
    body('lastName')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters'),
    
    body('rollNumber')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Roll number must be a positive integer'),
    
    body('parentPhone')
        .optional()
        .trim()
        .matches(/^[+]?[1-9][0-9]{7,14}$/)
        .withMessage('Please provide a valid phone number'),
    
    body('parentEmail')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email for parent')
        .normalizeEmail(),
    
    body('dateOfBirth')
        .optional()
        .isISO8601()
        .withMessage('Valid date of birth is required'),
    
    body('gender')
        .optional()
        .isIn(['male', 'female', 'other'])
        .withMessage('Gender must be male, female, or other')
];