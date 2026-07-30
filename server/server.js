import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');

// Ensure data directory and default tasks exist
function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(TASKS_FILE)) {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    // Seed initial tasks for rich initial experience
    const initialTasks = [
      {
        id: uuidv4(),
        title: "Complete To-Do List Application MVP",
        description: "Verify all endpoints, search, filter, and responsive UI features.",
        priority: "High",
        status: "In Progress",
        dueDate: todayStr,
        createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
        updatedAt: now.toISOString(),
        completedAt: null
      },
      {
        id: uuidv4(),
        title: "Review Sprint Project Requirements",
        description: "Ensure functional requirements, user stories, and acceptance criteria are satisfied.",
        priority: "High",
        status: "Completed",
        dueDate: todayStr,
        createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
        updatedAt: now.toISOString(),
        completedAt: new Date(now.getTime() - 3600000 * 2).toISOString()
      },
      {
        id: uuidv4(),
        title: "Design Responsive Dashboard Wireframes",
        description: "Create glassmorphic task card layouts and priority status indicators.",
        priority: "Medium",
        status: "Pending",
        dueDate: new Date(now.getTime() + 86400000 * 2).toISOString().split('T')[0],
        createdAt: new Date(now.getTime() - 86400000).toISOString(),
        updatedAt: new Date(now.getTime() - 86400000).toISOString(),
        completedAt: null
      },
      {
        id: uuidv4(),
        title: "Buy Groceries for the Week",
        description: "Milk, organic eggs, sourdough bread, avocado, fresh fruits, and spinach.",
        priority: "Low",
        status: "Pending",
        dueDate: new Date(now.getTime() + 86400000 * 4).toISOString().split('T')[0],
        createdAt: new Date(now.getTime() - 43200000).toISOString(),
        updatedAt: new Date(now.getTime() - 43200000).toISOString(),
        completedAt: null
      }
    ];

    fs.writeFileSync(TASKS_FILE, JSON.stringify(initialTasks, null, 2), 'utf-8');
  }
}

function readTasks() {
  ensureDataFile();
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading tasks file:", error);
    return [];
  }
}

function writeTasks(tasks) {
  ensureDataFile();
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error("Error writing tasks file:", error);
    return false;
  }
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// GET /api/tasks - Retrieve all tasks
app.get('/api/tasks', (req, res) => {
  const tasks = readTasks();
  res.json(tasks);
});

// GET /api/tasks/:id - Retrieve single task
app.get('/api/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

// POST /api/tasks - Create new task
app.post('/api/tasks', (req, res) => {
  const { title, description, dueDate, priority, status } = req.body;

  // Validation: Title required & max 100 characters
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and cannot be empty.' });
  }

  if (title.trim().length > 100) {
    return res.status(400).json({ error: 'Title cannot exceed 100 characters.' });
  }

  const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
  const validStatuses = ['Pending', 'In Progress', 'Completed'];

  const now = new Date().toISOString();
  const isCompleted = status === 'Completed';

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: validPriorities.includes(priority) ? priority : 'Medium',
    dueDate: dueDate || '',
    status: validStatuses.includes(status) ? status : 'Pending',
    createdAt: now,
    updatedAt: now,
    completedAt: isCompleted ? now : null
  };

  const tasks = readTasks();
  tasks.unshift(newTask);
  writeTasks(tasks);

  res.status(201).json(newTask);
});

// PUT /api/tasks/:id - Update task
app.put('/api/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, dueDate, priority, status } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and cannot be empty.' });
  }

  if (title.trim().length > 100) {
    return res.status(400).json({ error: 'Title cannot exceed 100 characters.' });
  }

  const existingTask = tasks[index];
  const now = new Date().toISOString();

  let completedAt = existingTask.completedAt;
  if (status === 'Completed' && existingTask.status !== 'Completed') {
    completedAt = now;
  } else if (status && status !== 'Completed') {
    completedAt = null;
  }

  const updatedTask = {
    ...existingTask,
    title: title.trim(),
    description: description !== undefined ? description.trim() : existingTask.description,
    dueDate: dueDate !== undefined ? dueDate : existingTask.dueDate,
    priority: priority || existingTask.priority,
    status: status || existingTask.status,
    updatedAt: now,
    completedAt: completedAt
  };

  tasks[index] = updatedTask;
  writeTasks(tasks);

  res.json(updatedTask);
});

// PATCH /api/tasks/:id/complete - Mark task as done
app.patch('/api/tasks/:id/complete', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const now = new Date().toISOString();
  const updatedTask = {
    ...tasks[index],
    status: 'Completed',
    completedAt: now,
    updatedAt: now
  };

  tasks[index] = updatedTask;
  writeTasks(tasks);

  res.json(updatedTask);
});

// PATCH /api/tasks/:id/undo - Restore task back to Pending
app.patch('/api/tasks/:id/undo', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const now = new Date().toISOString();
  const updatedTask = {
    ...tasks[index],
    status: 'Pending',
    completedAt: null,
    updatedAt: now
  };

  tasks[index] = updatedTask;
  writeTasks(tasks);

  res.json(updatedTask);
});

// DELETE /api/tasks/:id - Delete task permanently
app.delete('/api/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const filtered = tasks.filter(t => t.id !== req.params.id);

  if (tasks.length === filtered.length) {
    return res.status(404).json({ error: 'Task not found' });
  }

  writeTasks(filtered);
  res.json({ message: 'Task deleted successfully', id: req.params.id });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
