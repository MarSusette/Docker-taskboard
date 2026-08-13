const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: '127.0.0.1',
  port: 3307,
  user: 'root',
  password: 'rootpassword',
  database: 'taskboard_db'
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: "System Online" });
});

app.get('/todos', (req, res) => {
  db.query('SELECT * FROM todos', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const tasks = results.map(task => ({
      id: task.id,
      title: task.title,
      completed: task.completed === 1
    }));
    res.json(tasks);
  });
});

app.post('/todos', (req, res) => {
  const { title } = req.body;
  db.query('INSERT INTO todos (title, completed) VALUES (?, ?)', [title, false], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ status: "success" });
  });
});

app.put('/todos/:id', (req, res) => {
  const { id } = req.params;
  const { completed } = req.body;
  
  db.query('UPDATE todos SET completed = ? WHERE id = ?', [completed, id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ status: "success" });
  });
});

app.delete('/todos/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('DELETE FROM todos WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ status: "success" });
  });
});

app.listen(5000, () => {
  console.log('Node.js server running on http://localhost:5000');
});