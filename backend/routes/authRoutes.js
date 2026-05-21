const express = require('express');
const router = express.Router();
const { validateBody } = require('../middleware/zodValidate');
const { registerSchema, loginSchema } = require('../validators');

const { register, login } = require('../controllers/authController');

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);

module.exports = router;
