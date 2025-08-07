import Joi from 'joi';

const login = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
});

const register = Joi.object({
    email: Joi.string().required(),
    username: Joi.string().required(),
    password: Joi.string().required(),
    currencyId: Joi.string().required(),
    inviteCode: Joi.string().allow('').optional()
});

const affiliateRegister = Joi.object({
    email: Joi.string().required(),
    username: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    password: Joi.string().required(),
    referralCode: Joi.string().required()
});

export default {
    login,
    register,
    affiliateRegister
};
