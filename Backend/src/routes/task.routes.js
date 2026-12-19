const express = require('express');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  toggleComplete,
  deleteTask,
  getTaskSummary,
  getTags
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const {
  validateTask,
  validateTaskUpdate,
  validateTaskId,
  validateTag
} = require('../middleware/validate');

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

// Task routes
router.route('/')
  .get(getTasks)
  .post(validateTask, createTask);

router.get('/summary', getTaskSummary);
router.get('/tags', getTags);

router.route('/:id')
  .get(validateTaskId, getTask)
  .patch(validateTaskId, validateTaskUpdate, updateTask)
  .delete(validateTaskId, deleteTask);

router.patch('/:id/complete', validateTaskId, toggleComplete);

module.exports = router;