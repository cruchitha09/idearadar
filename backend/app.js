const express = require('express');
const cors = require('cors');
const session = require('express-session');
const dotenv = require('dotenv');
const ideasRouter = require('./routes/ideas');
const usersRouter = require('./routes/users');
const db = require('./db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'idearadar-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));
app.use(requestLogger);

app.use('/api/users', usersRouter);
app.use('/api/ideas', ideasRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'backend' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await db.query('SELECT 1');
    app.listen(PORT, () => {
      console.log(`IdeaRadar backend listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to MySQL:', error.message);
    process.exit(1);
  }
};

startServer();
