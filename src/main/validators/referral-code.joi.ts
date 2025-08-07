import Joi from 'joi';

const referralCode = Joi.object({
    referralCode: Joi.string().required()
});

const createReferralCode = Joi.object({
    name: Joi.string().allow('').required()
});

export default {
    referralCode,
    createReferralCode
};
