import Joi from 'joi';

const launchGame = Joi.object({
    language: Joi.string().allow('').optional(),
    currency: Joi.string().required(),
    gameCode: Joi.string().allow('').required(),
    productCode: Joi.number().required(),
    gameType: Joi.string().required()
});

const agLaunchGame = Joi.object({
    gameCode: Joi.string().required()
});

const getActiveProviders = Joi.object({
    gameType: Joi.string().allow('').required()
});

const games = Joi.object({
    productIds: Joi.array().required(),
    gameType: Joi.string().required(),
    currentPage: Joi.number().required(),
    perPage: Joi.number().required()
});

const agGames = Joi.object({
    categoryCodes: Joi.array().optional(),
    currentPage: Joi.number().required(),
    perPage: Joi.number().required()
});

const gameCode = Joi.object({
    gameCode: Joi.string().required()
});

const gameId = Joi.object({
    gameId: Joi.string().required()
});

const gameList = Joi.object({
    productCode: Joi.string().required(),
    currentPage: Joi.number().required(),
    perPage: Joi.number().required()
});

const updateGame = Joi.object({
    provider: Joi.string().required(),
    state: Joi.boolean().optional(),
    order: Joi.number().optional(),
    recommend: Joi.boolean().optional()
});

export default {
    launchGame,
    getActiveProviders,
    games,
    gameList,
    updateGame,
    agGames,
    gameCode,
    agLaunchGame,
    gameId
};
