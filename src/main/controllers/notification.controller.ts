import httpStatus from 'http-status';
import { Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// service
import notificationService from '@main/services/notification.service';

export const createNotifcation = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = req.body;
    if (req.file) {
        data.banner = req.file.filename;
    }
    const notification = await notificationService.createNotifcation(data);
    return res.send(notification);
});

export const getNotifcation = catchAsync(async (req: AuthRequest, res: Response) => {
    const { notificationId } = req.params;
    const notification = await notificationService.getNotificationById(notificationId);
    if (!notification) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Notification not found');
    }
    return res.send(notification);
});

export const getNotifcations = catchAsync(async (req: AuthRequest, res: Response) => {
    const notifications = await notificationService.getNotifications(String(req.user._id));
    return res.send(notifications);
});

export const getNotifcationList = catchAsync(async (req: AuthRequest, res: Response) => {
    const notifications = await notificationService.getNotificationList(req.body);
    return res.send(notifications);
});

export const updateNotifcation = catchAsync(async (req: AuthRequest, res: Response) => {
    const { notificationId } = req.params;

    const notification = await notificationService.getNotificationById(notificationId);
    if (!notification) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Notification not found');
    }

    const updated = await notificationService.updateNotification(String(notificationId), req.body);
    return res.send(updated);
});

export const updateNotifcationStatus = catchAsync(async (req: AuthRequest, res: Response) => {
    const { notificationId } = req.params;
    const { status } = req.body;

    const notification = await notificationService.getNotificationById(notificationId);
    if (!notification) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Notification not found');
    }

    const updated = await notificationService.updateNotification(String(notificationId), { status });
    return res.send(updated);
});

export const deleteNotification = catchAsync(async (req: AuthRequest, res: Response) => {
    const { notificationId } = req.params;

    const notification = await notificationService.getNotificationById(notificationId);
    if (!notification) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Notification not found');
    }
    await notificationService.deleteNotification(String(notificationId));
    return res.status(httpStatus.NO_CONTENT).send();
});

export const readNotifcation = catchAsync(async (req: AuthRequest, res: Response) => {
    const userId = req.user._id;
    const { notificationId } = req.params;
    await notificationService.addNotificationViewer(String(notificationId), userId);
    return res.status(httpStatus.NO_CONTENT).send();
});

export const deleteMarkNotifcation = catchAsync(async (req: AuthRequest, res: Response) => {
    const userId = req.user._id;
    const { notificationId } = req.params;
    await notificationService.addNotificationDeleter(String(notificationId), userId);
    return res.status(httpStatus.NO_CONTENT).send();
});
