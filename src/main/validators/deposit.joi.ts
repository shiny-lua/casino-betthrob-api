import Joi from 'joi';

const getDeposits = Joi.object({
    status: Joi.string().allow('').optional(),
    username: Joi.string().allow('').optional(),
    currentPage: Joi.number().required(),
    rowsPerPage: Joi.number().required(),
    isAll: Joi.boolean().optional(),
    date: Joi.object({
        start: Joi.string().required(),
        end: Joi.string().required()
    }).optional()
});

const getDepositItem = Joi.object({
    orderId: Joi.string().required(),
    payinType: Joi.string().required()
});

const depositId = Joi.object({
    depositId: Joi.string().required()
});

const adminDeposit = Joi.object({
    userId: Joi.string().required(),
    amount: Joi.number().min(0).required(),
    comment: Joi.string().allow('').required()
});

export default {
    getDeposits,
    depositId,
    getDepositItem,
    adminDeposit
};
