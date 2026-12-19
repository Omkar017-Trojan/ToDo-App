const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// @desc    Get all tasks with filters and search
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { view, search, priority, tag, sort, order, from, to } = req.query;
    const conditions = [{ owner: req.user.id }];
    const now = new Date();

    if (view === 'pending') conditions.push({ status: 'pending' });
    else if (view === 'completed') conditions.push({ status: 'completed' });
    else if (view === 'overdue') conditions.push({ status: 'pending', dueDate: { $lt: now, $ne: null } });
    else if (view === 'upcoming') conditions.push({ status: 'pending', dueDate: { $gte: now } });

    if (search) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      conditions.push({
        $or: [
          { title: { $regex: escaped, $options: 'i' } },
          { description: { $regex: escaped, $options: 'i' } }
        ]
      });
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) conditions.push({ priority });
    if (tag) conditions.push({ tags: tag.trim().toLowerCase() });

    if (from || to) {
      const dueDate = {};
      if (from) {
        const fromDate = new Date(from);
        if (Number.isNaN(fromDate.getTime())) return res.status(400).json({ success: false, message: 'Invalid from date' });
        dueDate.$gte = fromDate;
      }
      if (to) {
        const toDate = new Date(to);
        if (Number.isNaN(toDate.getTime())) return res.status(400).json({ success: false, message: 'Invalid to date' });
        dueDate.$lte = toDate;
      }
      conditions.push({ dueDate });
    }

    const query = conditions.length === 1 ? conditions[0] : { $and: conditions };
    let tasks = await Task.find(query);
    const direction = order === 'desc' ? -1 : 1;
    const priorityRank = { high: 3, medium: 2, low: 1 };

    tasks.sort((a, b) => {
      let result = 0;
      if (sort === 'priority') {
        result = priorityRank[a.priority] - priorityRank[b.priority];
      } else if (sort === 'createdAt') {
        result = new Date(a.createdAt) - new Date(b.createdAt);
      } else if (sort === 'title') {
        result = String(a.title).localeCompare(String(b.title), undefined, { sensitivity: 'base' });
      } else {
        if (!a.dueDate && b.dueDate) return 1;
        if (a.dueDate && !b.dueDate) return -1;
        if (a.dueDate && b.dueDate) result = new Date(a.dueDate) - new Date(b.dueDate);
      }
      return sort === 'priority' ? result * direction : result * direction;
    });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, priority, dueDate, tags } = req.body;
    const normalizedTags = [...new Set((tags || []).map(tag => String(tag).trim().toLowerCase()).filter(Boolean))];
    if (normalizedTags.length > 5 || normalizedTags.some(tag => tag.length > 20)) {
      return res.status(400).json({
        success: false,
        message: 'Tags must be unique, at most 5, and 20 characters or fewer'
      });
    }

    const task = await Task.create({
      owner: req.user.id, // Set owner from authenticated user - NEVER from request body
      title,
      description,
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: normalizedTags
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PATCH /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, priority, dueDate, tags, status } = req.body;
    const update = {};
    if (title !== undefined) update.title = title;
    if (description !== undefined) update.description = description;
    if (priority !== undefined) update.priority = priority;
    if (dueDate !== undefined) update.dueDate = dueDate ? new Date(dueDate) : null;
    if (tags !== undefined) {
      update.tags = [...new Set(tags.map(tag => String(tag).trim().toLowerCase()).filter(Boolean))];
      if (update.tags.length > 5 || update.tags.some(tag => tag.length > 20)) {
        return res.status(400).json({
          success: false,
          message: 'Tags must be unique, at most 5, and 20 characters or fewer'
        });
      }
    }
    if (status !== undefined) {
      update.status = status;
      update.completedAt = status === 'completed' ? new Date() : null;
    }

    // Find task and ensure ownership in one query
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      update,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete/Reopen task
// @route   PATCH /api/tasks/:id/complete
// @access  Private
exports.toggleComplete = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    task.status = task.status === 'completed' ? 'pending' : 'completed';
    task.completedAt = task.status === 'completed' ? new Date() : null;

    await task.save();

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get task summary (counts per category)
// @route   GET /api/tasks/summary
// @access  Private
exports.getTaskSummary = async (req, res, next) => {
  try {
    const pending = await Task.countDocuments({ owner: req.user.id, status: 'pending' });
    const completed = await Task.countDocuments({ owner: req.user.id, status: 'completed' });

    const now = new Date();
    const overdue = await Task.countDocuments({
      owner: req.user.id,
      status: 'pending',
      dueDate: { $lt: now, $ne: null }
    });

    const upcoming = await Task.countDocuments({
      owner: req.user.id,
      status: 'pending',
      dueDate: { $gte: now }
    });

    res.json({
      success: true,
      data: { pending, completed, overdue, upcoming }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get distinct tags for current user
// @route   GET /api/tasks/tags
// @access  Private
exports.getTags = async (req, res, next) => {
  try {
    const tags = await Task.distinct('tags', { owner: req.user.id });
    res.json({
      success: true,
      data: tags
    });
  } catch (error) {
    next(error);
  }
};