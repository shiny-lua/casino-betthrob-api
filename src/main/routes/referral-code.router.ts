import express from 'express';
import { createValidator } from 'express-joi-validation';
// middlewares
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/referral-code.joi';
// controller
import { getReferralCodes, createReferralCode, getReferralStatus } from '@main/controllers/referral-code.controller';

const router = express.Router();
const validator = createValidator();

router.route('/status').get(auth, getReferralStatus);

router
    .route('/')
    .get(auth, getReferralCodes)
    .post(auth, validator.body(joiSchema.createReferralCode), createReferralCode);

export default router;
