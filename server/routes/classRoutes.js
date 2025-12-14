import express from 'express';
import {
  getClasses,
  getActiveClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  getAllTeachers,
  getStudentClass
} from '../controllers/classController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// Get classes for dropdowns (available to admin and teacher)
router.get('/active', authorize('admin', 'teacher'), getActiveClasses);
router.get('/teachers', authorize('admin', 'teacher'), getAllTeachers);
router.get('/student/my-class', protect, authorize('student'), getStudentClass);

// Full CRUD operations (admin only)
router.route('/')
  .get(authorize('admin', 'teacher'), getClasses)
  .post(authorize('admin'), createClass);

router.route('/:id')
  .get(authorize('admin', 'teacher'), getClass)
  .put(authorize('admin'), updateClass)
  .delete(authorize('admin'), deleteClass);

export default router;