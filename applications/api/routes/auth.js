'use strict';

const { Router } = require('express');
const UserController = require('../controllers/User');
const { authentication } = require('../middlewares/auth');

const router = Router();

router.post('/login', UserController.login);
router.post('/register', UserController.register);
router.post('/refresh', UserController.refresh);
router.post('/logout', authentication, UserController.logout);
router.get('/me', authentication, UserController.me);

module.exports = router;
