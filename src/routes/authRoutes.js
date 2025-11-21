const express = require('express');
const { registers, logins, logouts, getProfile } = require('../controllers/authControllers');
const { registerValidator, loginValidator } = require('../validators/auth');
const { authenticate } = require('../middleware/auth');
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many login attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/register', registerValidator, registers);

router.post('/login', loginLimiter, loginValidator, logins);

router.post('/logout', authenticate, logouts);

router.get('/profile', authenticate, getProfile);


module.exports = router;