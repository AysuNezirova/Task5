const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

const axios = require('axios'); 



router.post('/register', async (req, res) => {
  const { username, email, password, captcha } = req.body;


  const secretKey = process.env.RECAPTCHA_SECRET; 
  const response = await axios.post(
    `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captcha}`
  );

  if (!response.data.success) {
    return res.status(400).json({ error: "Captcha doğrulanmadı" });
  }

 
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: 'E-mail artıq mövcuddur' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, password: hashed });

  req.session.userId = user._id;
  return res.json({ message: 'Register uğurludur' });
});


router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: 'E-mail və ya şifrə yanlışdır' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: 'E-mail və ya şifrə yanlışdır' });

  req.session.userId = user._id; 
  return res.json({ message: 'Login uğurludur' });
});


module.exports = router;
