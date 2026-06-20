const Project = require('../models/Project');

const getAllProjects = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = req.user ? { owner: req.user.id } : {};

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: projects,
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
      message: 'Loyihalarni olishda xatolik.',
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user) query.owner = req.user.id;

    const project = await Project.findOne(query);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Loyiha topilmadi.',
      });
    }

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri loyiha ID.',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Loyihani olishda xatolik.',
    });
  }
};

const createProject = async (req, res) => {
  try {
    const { title, description, color } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Loyiha nomi talab qilinadi.',
      });
    }

    const project = await Project.create({
      title,
      description,
      color,
      owner: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Loyiha muvaffaqiyatli yaratildi.',
      data: project,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Loyiha yaratishda xatolik.',
    });
  }
};

const updateProject = async (req, res) => {
  try {
    const { title, description, color } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { title, description, color },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Loyiha topilmadi.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Loyiha muvaffaqiyatli yangilandi.',
      data: project,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri loyiha ID.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Loyihani yangilashda xatolik.',
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Loyiha topilmadi.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Loyiha muvaffaqiyatli o\'chirildi.',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri loyiha ID.',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Loyihani o\'chirishda xatolik.',
    });
  }
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
