import Joi from 'joi';

const vipSpinPrizeId = Joi.object({
    vipSpinPrizeId: Joi.string().required()
});

const updateVipSpinPrize = Joi.object({
    prizes: Joi.array().min(16).max(16).optional(),
    tiersId: Joi.string().optional()
});

const createVipSpinPrize = Joi.object({
    prizes: Joi.array().min(16).max(16).required(),
    tiersId: Joi.string().required()
});

export default {
    vipSpinPrizeId,
    createVipSpinPrize,
    updateVipSpinPrize
};
