const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateTask = [
  body('title')
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 100 })
    .withMessage('Task title cannot exceed 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Task description cannot exceed 500 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
];

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', auth, validateTask, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, priority, dueDate, tags } = req.body;

    const task = new Task({
      title,
      description,
      priority,
      dueDate,
      tags,
      user: req.user._id
    });

    await task.save();

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tasks
// @desc    Get all tasks for current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { completed, priority, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = { user: req.user._id };
    
    if (completed !== undefined) {
      query.completed = completed === 'true';
    }
    
    if (priority) {
      query.priority = priority;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const tasks = await Task.find(query).sort(sortOptions);

    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get a specific task
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', auth, validateTask, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PATCH /api/tasks/:id/complete
// @desc    Toggle task completion status
// @access  Private
router.patch('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.completed = !task.completed;
    await task.save();

    res.json({
      message: `Task ${task.completed ? 'completed' : 'uncompleted'} successfully`,
      task
    });
  } catch (error) {
    console.error('Toggle task completion error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PATCH /api/tasks/:id/rate
// @desc    Rate a task
// @access  Private
router.patch('/:id/rate', auth, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating } = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { rating },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({
      message: 'Task rated successfully',
      task
    });
  } catch (error) {
    console.error('Rate task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tasks/analytics/summary
// @desc    Get task analytics using MongoDB aggregation
// @access  Private
router.get('/analytics/summary', auth, async (req, res) => {
  try {
    const analytics = await Task.aggregate([
      // Match tasks for current user
      { $match: { user: req.user._id } },
      
      // Group by completion status
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: ['$completed', 1, 0] }
          },
          pendingTasks: {
            $sum: { $cond: ['$completed', 0, 1] }
          },
          averageRating: {
            $avg: { $cond: [{ $ne: ['$rating', null] }, '$rating', null] }
          },
          // Group by priority
          priorityStats: {
            $push: {
              priority: '$priority',
              completed: '$completed'
            }
          },
          // Group by tags
          allTags: { $push: '$tags' }
        }
      },
      
      // Calculate additional metrics
      {
        $addFields: {
          completionRate: {
            $multiply: [
              { $divide: ['$completedTasks', '$totalTasks'] },
              100
            ]
          },
          // Calculate priority breakdown
          priorityBreakdown: {
            $reduce: {
              input: '$priorityStats',
              initialValue: { low: 0, medium: 0, high: 0 },
              in: {
                $mergeObjects: [
                  '$$value',
                  {
                    $switch: {
                      branches: [
                        { case: { $eq: ['$$this.priority', 'low'] }, then: { low: { $add: ['$$value.low', 1] } } },
                        { case: { $eq: ['$$this.priority', 'medium'] }, then: { medium: { $add: ['$$value.medium', 1] } } },
                        { case: { $eq: ['$$this.priority', 'high'] }, then: { high: { $add: ['$$value.high', 1] } } }
                      ],
                      default: '$$value'
                    }
                  }
                ]
              }
            }
          }
        }
      },
      
      // Project final result
      {
        $project: {
          _id: 0,
          totalTasks: 1,
          completedTasks: 1,
          pendingTasks: 1,
          completionRate: { $round: ['$completionRate', 2] },
          averageRating: { $round: ['$averageRating', 2] },
          priorityBreakdown: 1
        }
      }
    ]);

    res.json({
      analytics: analytics[0] || {
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        completionRate: 0,
        averageRating: 0,
        priorityBreakdown: { low: 0, medium: 0, high: 0 }
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tasks/analytics/monthly
// @desc    Get monthly task completion trends using MongoDB aggregation
// @access  Private
router.get('/analytics/monthly', auth, async (req, res) => {
  try {
    const monthlyStats = await Task.aggregate([
      // Match tasks for current user
      { $match: { user: req.user._id } },
      
      // Group by month and completion status
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: ['$completed', 1, 0] }
          },
          averageRating: {
            $avg: { $cond: [{ $ne: ['$rating', null] }, '$rating', null] }
          }
        }
      },
      
      // Sort by year and month
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      
      // Project final result
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          totalTasks: 1,
          completedTasks: 1,
          completionRate: {
            $round: [
              { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] },
              2
            ]
          },
          averageRating: { $round: ['$averageRating', 2] }
        }
      }
    ]);

    res.json({ monthlyStats });
  } catch (error) {
    console.error('Monthly analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 