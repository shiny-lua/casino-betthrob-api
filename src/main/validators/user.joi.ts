import Joi from 'joi';

const userId = Joi.object({
    userId: Joi.string().required()
});

const updateUser = Joi.object({
    username: Joi.string().allow('').required()
});

const updateUserStatus = Joi.object({
    userId: Joi.string().required(),
    status: Joi.string().valid('active', 'locked').required()
});

const createUser = Joi.object({
    password: Joi.string().required(),
    roleId: Joi.string().required(),
    username: Joi.string().required()
});

const blockUser = Joi.object({
    userId: Joi.string().required(),
    status: Joi.string().required()
});

const getUsers = Joi.object({
    status: Joi.string().required(),
    username: Joi.string().allow('').optional(),
    phone: Joi.string().allow('').optional(),
    email: Joi.string().allow('').optional(),
    currentPage: Joi.number().required(),
    rowsPerPage: Joi.number().required(),
    isAll: Joi.boolean().optional(),
    date: Joi.object({
        start: Joi.string().required(),
        end: Joi.string().required()
    }).optional()
});

const updatePassword = Joi.object({
    password: Joi.string().required()
});

const updateAdminPassword = Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().required(),
    adminCode: Joi.string().required()
});

export default {
    userId,
    createUser,
    getUsers,
    blockUser,
    updateUser,
    updateUserStatus,
    updatePassword,
    updateAdminPassword
};
