import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/deposit.joi';
// controller
import {
    adminDeposit,
    cancelDeposit,
    getDepositItem,
    getDeposits,
    getPendingDeposit
} from '@main/controllers/deposit.controller';

const router = express.Router();
const validator = createValidator();

router.route('/pending').get(auth, getPendingDeposit);
router.route('/cancel').patch(auth, validator.body(joiSchema.depositId), cancelDeposit);
router.route('/list').post(auth, validator.body(joiSchema.getDeposits), getDeposits);
router.route('/item').post(auth, validator.body(joiSchema.getDepositItem), getDepositItem);
router.route('/admin-deposit').post(auth, validator.body(joiSchema.adminDeposit), adminDeposit);

export default router;
