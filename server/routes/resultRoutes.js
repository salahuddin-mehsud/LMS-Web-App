import express from 'express';
import {
  addResult,
  getAllResults, // ADD THIS IMPORT
  getStudentResults,
  getClassResults,
  updateResult,
  deleteResult,
  publishResults,
  getResultAnalytics
} from '../controllers/resultController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('admin', 'teacher'), getAllResults) // ADD THIS LINE
  .post(authorize('admin', 'teacher'), addResult);

router.get('/student/:studentId', authorize('admin', 'teacher', 'student'), getStudentResults);
router.get('/class/:classId', authorize('admin', 'teacher'), getClassResults);
router.get('/analytics', authorize('admin', 'teacher'), getResultAnalytics);
router.put('/publish/:examName', authorize('admin'), publishResults);

router.route('/:id')
  .put(authorize('admin', 'teacher'), updateResult)
  .delete(authorize('admin'), deleteResult);

export default router;