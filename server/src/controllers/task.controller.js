const Task = require('../models/task.model');
const Activity = require('../models/activity.model');

const getTasks = async (req, res, next) => {
  try {
    const { teamId } = req.query;
    const filter = teamId ? { teamId } : {};
    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar')
      .lean();
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('comments.userId', 'name email avatar')
      .lean();
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id
    });

    Activity.create({
      userId: req.user._id,
      action: 'CREATED_TASK',
      details: { taskId: task._id, title: task.title },
      teamId: task.teamId
    }).catch(err => console.error(err));

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!task) return res.status(404).json({ message: 'Task not found' });

    Activity.create({
      userId: req.user._id,
      action: 'UPDATED_TASK',
      details: { taskId: task._id, changes: req.body },
      teamId: task.teamId
    }).catch(err => console.error(err));

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.comments.push({
      userId: req.user._id,
      text: req.body.text
    });

    await task.save();
    
    const updatedTask = await Task.findById(req.params.id)
      .populate('comments.userId', 'name email avatar')
      .lean();

    res.status(201).json(updatedTask.comments);
  } catch (error) {
    next(error);
  }
};

const addAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const attachment = {
      name: req.file.originalname,
      url: `http://localhost:5000/uploads/${req.file.filename}`,
      fileType: req.file.mimetype
    };

    task.attachments.push(attachment);
    await task.save();

    res.status(201).json(task.attachments);
  } catch (error) {
    next(error);
  }
};

const deleteAttachment = async (req, res, next) => {
  try {
    // Only Admin can delete attachments
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only admins can delete attachments' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.attachments = task.attachments.filter(a => a._id.toString() !== req.params.attachmentId);
    await task.save();

    res.status(200).json(task.attachments);
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id).lean();
    if (!task) return res.status(404).json({ message: 'Task not found' });

    Activity.create({
      userId: req.user._id,
      action: 'DELETED_TASK',
      details: { taskId: task._id, title: task.title },
      teamId: task.teamId
    }).catch(err => console.error(err));

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  getTasks, 
  getTaskById, 
  createTask, 
  updateTask, 
  deleteTask, 
  addComment, 
  addAttachment,
  deleteAttachment
};
