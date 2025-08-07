import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/user.joi';
// controller
import {
    getUser,
    createUser,
    updateUser,
    updatePassword,
    updateUserStatus,
    getUsers,
    getUserCount,
    blockUser,
    updateAdminPassword
} from '@main/controllers/user.controller';

const router = express.Router();
const validator = createValidator();

router.route('/').post(auth, validator.body(joiSchema.createUser), createUser);

router.route('/users-count').get(auth, getUserCount);
router.route('/get-users').post(auth, validator.body(joiSchema.getUsers), getUsers);
router.route('/block').patch(auth, validator.body(joiSchema.blockUser), blockUser);
router.route('/admin-password').post(auth, validator.body(joiSchema.updateAdminPassword), updateAdminPassword);

router
    .route('/:userId')
    .get(auth, validator.params(joiSchema.userId), getUser)
    .put(auth, validator.params(joiSchema.userId), validator.body(joiSchema.updateUser), updateUser)
    .patch(auth, validator.params(joiSchema.userId), validator.body(joiSchema.updateUserStatus), updateUserStatus);

router
    .route('/:userId/password')
    .patch(auth, validator.params(joiSchema.userId), validator.body(joiSchema.updatePassword), updatePassword);

export default router;
