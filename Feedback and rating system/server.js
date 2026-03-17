require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const authRoutes     = require('./routes/auth');
const menuRoutes     = require('./routes/menu');
const orderRoutes    = require('./routes/orders');
const feedbackRoutes = require('./routes/feedback');

const app  = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send('CafePulse Backend Running 🚀');
});

app.use('/api/auth',     authRoutes);
app.use('/api/menu',     menuRoutes);
app.use('/api/orders',   orderRoutes);
app.use('/api/feedback', feedbackRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log('🚀  CafePulse API running at http://localhost:' + PORT);
});