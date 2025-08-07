import express from 'express';
import { createValidator } from 'express-joi-validation';
// auth
import auth from '@middlewares/auth';
// joi
import joiSchema from '@main/validators/notification.joi';
// controller
import {
    createNotifcation,
    deleteMarkNotifcation,
    deleteNotification,
    getNotifcation,
    getNotifcationList,
    getNotifcations,
    readNotifcation,
    updateNotifcation,
    updateNotifcationStatus
} from '@main/controllers/notification.controller';
import { uploadFile } from '@middlewares/upload';

const router = express.Router();
const validator = createValidator();

router
    .route('/')
    .get(auth, getNotifcations)
    .post(auth, uploadFile.single('notification'), validator.body(joiSchema.createNotification), createNotifcation);

router.route('/list').post(auth, validator.body(joiSchema.getNotifcationList), getNotifcationList);

router.route('/read/:notificationId').patch(auth, validator.params(joiSchema.notificationId), readNotifcation);
router.route('/delete/:notificationId').patch(auth, validator.params(joiSchema.notificationId), deleteMarkNotifcation);

router
    .route('/:notificationId')
    .get(auth, validator.params(joiSchema.notificationId), getNotifcation)
    .put(
        auth,
        uploadFile.single('notification'),
        validator.params(joiSchema.notificationId),
        validator.body(joiSchema.updateNotification),
        updateNotifcation
    )
    .patch(
        auth,
        validator.params(joiSchema.notificationId),
        validator.body(joiSchema.updateNotificationStatus),
        updateNotifcationStatus
    )
    .delete(auth, validator.params(joiSchema.notificationId), deleteNotification);

export default router;
