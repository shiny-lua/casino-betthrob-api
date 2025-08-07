import Joi from 'joi';

const notificationId = Joi.object({
    notificationId: Joi.string().required()
});

const updateNotificationStatus = Joi.object({
    status: Joi.boolean().required()
});

const createNotification = Joi.object({
    title: Joi.string().required(),
    content: Joi.string().required(),
    link: Joi.string().allow('').optional(),
    category: Joi.string().required()
});

const updateNotification = Joi.object({
    title: Joi.string().optional(),
    content: Joi.string().optional(),
    banner: Joi.string().optional(),
    link: Joi.string().optional(),
    category: Joi.string().optional(),
    status: Joi.boolean().optional()
});

const getNotifcationList = Joi.object({
    status: Joi.string().required(),
    currentPage: Joi.number().required(),
    rowsPerPage: Joi.number().required(),
    date: Joi.object({
        start: Joi.string().required(),
        end: Joi.string().required()
    }).optional()
});

export default {
    notificationId,
    createNotification,
    getNotifcationList,
    updateNotification,
    updateNotificationStatus
};
