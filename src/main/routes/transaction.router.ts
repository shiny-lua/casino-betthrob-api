import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/transaction.joi';
// controller
import { getTransactionList } from '@main/controllers/transaction.controller';

const router = express.Router();
const validator = createValidator();

router.route('/list').post(auth, validator.body(joiSchema.getTransaction), getTransactionList);
router.route('/bet').post(auth, validator.body(joiSchema.getTransaction), getTransactionList);

export default router;
