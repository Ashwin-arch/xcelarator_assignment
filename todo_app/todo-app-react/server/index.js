const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'todos.json');

app.use(cors());
app.use(express.json());

const readTodos = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writeTodos = (todos) => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
};

app.get('/api/todos', (_req, res) => {
  res.json(readTodos());
});

app.post('/api/todos', (req, res) => {
  const todos = readTodos();
  const { title, description } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const newTodo = {
    id: Date.now(),
    title: title.trim(),
    description: description || '',
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(newTodo);
  writeTodos(todos);
  res.status(201).json(newTodo);
});

app.put('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const id = parseInt(req.params.id, 10);
  const index = todos.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: 'Todo not found' });
  todos[index] = { ...todos[index], ...req.body, id: todos[index].id };
  writeTodos(todos);
  res.json(todos[index]);
});

app.delete('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const id = parseInt(req.params.id, 10);
  const filtered = todos.filter(t => t.id !== id);
  if (filtered.length === todos.length) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  writeTodos(filtered);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Todo backend running on http://localhost:${PORT}`);
});
