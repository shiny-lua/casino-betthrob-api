import Joi from 'joi';

const sportId = Joi.object({
    sportId: Joi.string().required()
});

const updateSport = Joi.object({
    order: Joi.number().optional(),
    state: Joi.boolean().optional(),
    product_title: Joi.string().optional()
});

export default {
    sportId,
    updateSport
};
