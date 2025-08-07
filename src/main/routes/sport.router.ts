import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
import { uploadSingleFile } from '@middlewares/upload';
// joi
import joiSchema from '@main/validators/sport.joi';
// controller
import { deleteSport, getSportList, getSports, updateSport } from '@main/controllers/sport.controller';

const router = express.Router();
const validator = createValidator();

router.route('/').get(getSports);
router.route('/list').get(auth, getSportList);

router
    .route('/:sportId')
    .patch(
        auth,
        uploadSingleFile,
        validator.params(joiSchema.sportId),
        validator.body(joiSchema.updateSport),
        updateSport
    )
    .delete(auth, validator.params(joiSchema.sportId), deleteSport);

export default router;
