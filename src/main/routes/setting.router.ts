import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/gs-pay.joi';
// controller
import { getDefaultData } from '@main/controllers/setting.controller';

const router = express.Router();
const validator = createValidator();

router.route('/site').get(getDefaultData);

export default router;
