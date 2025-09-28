require('dotenv').config();
const express = require('express');
const session = require('express-session');
const RedisStore = require('connect-redis')(session);
const redisClient = require('./utils/redisClient'); 
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;


connectDB();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));


app.use(session({
  store: new RedisStore({ client: redisClient }),
  name: 'sid', 
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, 
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 
  }
}));


app.use('/api/auth', authRoutes);


app.get('/api/dashboard', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  return res.json({ message: 'Dashboard content — yalnız girişdən sonra' });
});


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
