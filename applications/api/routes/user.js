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
router.get('/profile', authentication, UserController.me);

router.get('/', UserController.list);
router.post('/', UserController.register);
router.get('/:id', UserController.getById);
router.put('/:id', UserController.update);
router.delete('/:id', UserController.delete);

module.exports = router;
