import Joi from 'joi';

const bannerId = Joi.object({
    bannerId: Joi.string().required()
});

const updateBanner = Joi.object({
    order: Joi.number().optional(),
    status: Joi.boolean().optional()
});

const createBanner = Joi.object({
    order: Joi.number().required(),
    status: Joi.boolean().required()
});

export default {
    bannerId,
    createBanner,
    updateBanner
};
