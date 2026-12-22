require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// User ka data kaisa hoga
const User = mongoose.model('User', new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  avatarId: { type: String, default: 'f-1' },
  roleTitle: { type: String, default: 'Workspace Member' },
}, { timestamps: true }));

// Task ka data kaisa hoga
const Task = mongoose.model('Task', new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  dueDate: { type: String, default: '' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  order: { type: Number, default: 0 },
}, { timestamps: true }));

const TASK_FIELDS = ['title', 'description', 'dueDate', 'priority', 'status'];
const pick = (body) =>
  Object.fromEntries(TASK_FIELDS.filter((k) => typeof body?.[k] === 'string').map((k) => [k, body[k]]));

const safeTask = (t) => ({
  id: String(t._id),
  title: t.title,
  description: t.description,
  dueDate: t.dueDate,
  priority: t.priority,
  status: t.status,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

// Frontend ko sirf safe data bhejna (password hash kabhi nahi)
const safeUser = (u) => ({
  id: String(u._id),
  fullName: u.fullName,
  email: u.email,
  avatarId: u.avatarId,
  roleTitle: u.roleTitle,
  createdAt: u.createdAt,
});

const makeToken = (u) =>
  jwt.sign({ userId: String(u._id) }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Token check karne wala "guard"
const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please login again.' });
  }
};

// Error handle karne ka ek hi tareeka
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    console.log(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/', (req, res) => {
  res.send('FlowUp backend is running');
});

app.post('/api/register', handle(async (req, res) => {
  const { fullName, email, password } = req.body || {};
  if (!fullName || !email || !password || String(password).length < 6) {
    return res.status(400).json({ message: 'Name, email and 6+ character password required' });
  }
  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({ fullName, email, passwordHash });
  res.status(201).json({ token: makeToken(user), user: safeUser(user) });
}));

app.post('/api/login', handle(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password || ''), user.passwordHash));
  if (!ok) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: makeToken(user), user: safeUser(user) });
}));

app.patch('/api/me', auth, handle(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  for (const key of ['fullName', 'avatarId', 'roleTitle']) {
    if (typeof req.body?.[key] === 'string') user[key] = req.body[key];
  }
  await user.save();
  res.json({ user: safeUser(user) });
}));

app.put('/api/password', auth, handle(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!(await bcrypt.compare(String(currentPassword || ''), user.passwordHash))) {
    return res.status(400).json({ message: 'Current password is incorrect.' });
  }
  if (String(newPassword || '').length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  }
  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  await user.save();
  res.json({ message: 'Password updated' });
}));

// Tasks: har user ko sirf apne tasks milte hain
app.get('/api/tasks', auth, handle(async (req, res) => {
  const tasks = await Task.find({ userId: req.userId }).sort({ order: 1 });
  res.json(tasks.map(safeTask));
}));

app.post('/api/tasks', auth, handle(async (req, res) => {
  const data = pick(req.body);
  if (!data.title?.trim()) return res.status(400).json({ message: 'Task title is required' });
  const task = await Task.create({ ...data, userId: req.userId, order: -Date.now() });
  res.status(201).json(safeTask(task));
}));

app.patch('/api/tasks/:id', auth, handle(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  Object.assign(task, pick(req.body));
  await task.save();
  res.json(safeTask(task));
}));

app.delete('/api/tasks/:id', auth, handle(async (req, res) => {
  await Task.deleteOne({ _id: req.params.id, userId: req.userId });
  res.json({ message: 'Task deleted' });
}));

app.put('/api/task-order', auth, handle(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
  await Promise.all(ids.map((id, i) =>
    Task.updateOne({ _id: String(id), userId: req.userId }, { order: i })));
  res.json({ message: 'Order saved' });
}));

mongoose
  .connect('mongodb://127.0.0.1:27017/flowup')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => console.log('MongoDB connection error:', err.message));