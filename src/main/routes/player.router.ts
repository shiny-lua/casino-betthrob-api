import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
import { uploadAvatar, uploadKyc } from '@middlewares/upload';
// joi
import joiSchema from '@main/validators/player.joi';
// controller
import {
    updateAvatar,
    updateCurrency,
    updateUsername,
    updatePassword,
    getKyc,
    createKyc,
    getPlayerBalance,
    getPlayerWithdraw,
    getPlayerBonus,
    claimBonus,
    getPlayerDeposit,
    getPlayerTransactions,
    getPlayerGame
} from '@main/controllers/player.controller';

const router = express.Router();
const validator = createValidator();

router.route('/balance').get(auth, getPlayerBalance);
router.route('/username').patch(auth, validator.body(joiSchema.username), updateUsername);
router.route('/currency').patch(auth, validator.body(joiSchema.currencyId), updateCurrency);
router.route('/avatar').patch(auth, uploadAvatar, updateAvatar);
router.route('/password').patch(auth, validator.body(joiSchema.updatePassword), updatePassword);

router.route('/transaction').post(auth, validator.body(joiSchema.getTransaction), getPlayerTransactions);

router.route('/my-games').get(auth, getPlayerGame);

router.route('/deposit').post(auth, validator.body(joiSchema.getPayments), getPlayerDeposit);
router.route('/withdraw').post(auth, validator.body(joiSchema.getPayments), getPlayerWithdraw);
router.route('/bonus').post(auth, validator.body(joiSchema.getBonus), getPlayerBonus);
router.route('/bonus/:bonusId/claim').get(auth, validator.params(joiSchema.bonusId), claimBonus);

router
    .route('/kyc')
    .get(auth, getKyc)
    .post(auth, uploadKyc, validator.body(joiSchema.createKyc), createKyc)
    .patch(auth, validator.body(joiSchema.updatePassword), updatePassword);

export default router;
