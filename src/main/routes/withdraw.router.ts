import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/withdraw.joi';
// controller
import {
    adminWithdraw,
    approveWithdraw,
    createWithdraw,
    declineWithdraw,
    getPendingWithdaw,
    getWithdrawItem,
    getWithdraws
} from '@main/controllers/withdraw.controller';

const router = express.Router();
const validator = createValidator();

router.route('/').post(auth, validator.body(joiSchema.createWithdraw), createWithdraw);
router.route('/pending').get(auth, getPendingWithdaw);
router.route('/list').post(auth, validator.body(joiSchema.getWithdraws), getWithdraws);
router.route('/item').post(auth, validator.body(joiSchema.getWithdrawItem), getWithdrawItem);
router.route('/approve').post(auth, validator.body(joiSchema.approveWithdraw), approveWithdraw);
router.route('/decline').post(auth, validator.body(joiSchema.declineWithdraw), declineWithdraw);
router.route('/admin-withdraw').post(auth, validator.body(joiSchema.adminWithdraw), adminWithdraw);

export default router;
