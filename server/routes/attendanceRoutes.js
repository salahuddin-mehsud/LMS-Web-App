import express from 'express';
import {
  markAttendance,
  markBulkAttendance,
  getStudentAttendance,
  getClassAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceReport,
  getAttendanceByDate, // Add this import
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('admin', 'teacher'), getAttendanceByDate) // ADD THIS LINE
  .post(authorize('admin', 'teacher'), markAttendance);

router.post('/bulk', authorize('admin', 'teacher'), markBulkAttendance);
router.get('/student/:studentId', authorize('admin', 'teacher', 'student'), getStudentAttendance);
router.get('/class/:classId', authorize('admin', 'teacher'), getClassAttendance);
router.get('/report', authorize('admin'), getAttendanceReport);

router.route('/:id')
  .put(authorize('admin', 'teacher'), updateAttendance)
  .delete(authorize('admin'), deleteAttendance);

export default router;