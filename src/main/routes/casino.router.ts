import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/casino.joi';
// controller
import {
    gameSearch,
    getActiveProviders,
    getAllGameList,
    getGameDetail,
    getGames,
    getRecommendGameList,
    getSports,
    launchGame,
    recentBigWin,
    updateGame
} from '@main/controllers/casino.controller';
import { getActiveCategories, getAgGames, getAgGameDetail, agLaunchGame } from '@main/controllers/ag-casino.controller';
import { uploadFile } from '@middlewares/upload';

const router = express.Router();
const validator = createValidator();

router.route('/search').post(gameSearch);
//
router.route('/launch').post(auth, validator.body(joiSchema.launchGame), launchGame);
router.route('/provider').post(validator.body(joiSchema.getActiveProviders), getActiveProviders);
router.route('/games').post(validator.body(joiSchema.games), getGames);
router.route('/sports').get(getSports);
router.route('/game-detail/:gameCode').get(validator.params(joiSchema.gameCode), getGameDetail);
//
router.route('/ag-launch').post(auth, validator.body(joiSchema.agLaunchGame), agLaunchGame);
router.route('/ag-category').get(getActiveCategories);
router.route('/ag-games').post(validator.body(joiSchema.agGames), getAgGames);
router.route('/ag-game-detail/:gameCode').get(validator.params(joiSchema.gameCode), getAgGameDetail);
//
router.route('/game-list').post(auth, validator.body(joiSchema.gameList), getAllGameList);
router.route('/recommend').get(getRecommendGameList);
router.route('/recent-big-win').get(recentBigWin);
router
    .route('/game/:gameId')
    .patch(
        auth,
        uploadFile.single('game'),
        validator.params(joiSchema.gameId),
        validator.body(joiSchema.updateGame),
        updateGame
    );

export default router;
