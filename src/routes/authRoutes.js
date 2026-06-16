const express = require('express');
const router = express.Router();
const {
  login,
  register,
  getCurrentUser,
  getAllUsers,
  updateUser,
  deleteUser,
} = require('../controllers/authController');
const { loginValidation, registerValidation } = require('../validations');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleAuth');

router.post('/login', loginValidation, validate, login);
router.post('/register', auth, requireAdmin, registerValidation, validate, register);
router.get('/me', auth, getCurrentUser);
router.get('/', auth, requireAdmin, getAllUsers);
router.put('/:id', auth, requireAdmin, updateUser);
router.delete('/:id', auth, requireAdmin, deleteUser);

module.exports = router;
