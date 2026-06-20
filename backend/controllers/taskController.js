const Task = require('../models/Task');
const Project = require('../models/Project');

const getAllTasks = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = req.user ? { owner: req.user.id } : {};

    if (req.query.project) {
      filter.project = req.query.project;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('project', 'title color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Vazifalarni olishda xatolik.',
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user) query.owner = req.user.id;

    const task = await Task.findOne(query).populate('project', 'title color');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Vazifa topilmadi.',
      });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri vazifa ID.',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Vazifani olishda xatolik.',
    });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, project } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        success: false,
        message: 'Vazifa nomi va loyiha talab qilinadi.',
      });
    }

    const projectExists = await Project.findOne({
      _id: project,
      owner: req.user.id,
    });

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: 'Loyiha topilmadi.',
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project,
      owner: req.user.id,
    });

    const populatedTask = await Task.findById(task._id).populate(
      'project',
      'title color'
    );

    res.status(201).json({
      success: true,
      message: 'Vazifa muvaffaqiyatli yaratildi.',
      data: populatedTask,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Vazifa yaratishda xatolik.',
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, project } = req.body;

    if (project) {
      const projectExists = await Project.findOne({
        _id: project,
        owner: req.user.id,
      });
      if (!projectExists) {
        return res.status(404).json({
          success: false,
          message: 'Loyiha topilmadi.',
        });
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { title, description, status, priority, dueDate, project },
      { new: true, runValidators: true }
    ).populate('project', 'title color');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Vazifa topilmadi.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Vazifa muvaffaqiyatli yangilandi.',
      data: task,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri vazifa ID.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Vazifani yangilashda xatolik.',
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Vazifa topilmadi.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Vazifa muvaffaqiyatli o\'chirildi.',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri vazifa ID.',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Vazifani o\'chirishda xatolik.',
    });
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
