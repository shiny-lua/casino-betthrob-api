// model
import NotificationModel, { INotification } from '@main/models/notification.model';

export interface ICreateNotifcation {
    title: string;
    content: string;
    banner?: string;
    link?: string;
    category: string;
}

const createNotifcation = async (newNotification: ICreateNotifcation) => {
    return await NotificationModel.create(newNotification);
};

interface INotificationFilter {
    status: string;
    currentPage: number;
    rowsPerPage: number;
    date?: {
        start: string | Date;
        end: string | Date;
    };
}

const getNotificationList = async (filter: INotificationFilter) => {
    const conditions: any = {};
    if (filter.status === 'active') conditions.status = true;
    if (filter.status === 'disabled') conditions.status = false;

    if (filter.date) {
        const start = new Date(filter.date.start);
        const end = new Date(filter.date.end);
        conditions.createdAt = { $gte: start, $lte: end };
    }

    const skip = (filter.currentPage - 1) * filter.rowsPerPage;
    const total = await NotificationModel.countDocuments(conditions);
    console.log(conditions);
    const data = await NotificationModel.aggregate([
        {
            $match: conditions
        },
        {
            $skip: skip
        },
        {
            $limit: filter.rowsPerPage
        }
    ]);

    return { data, total };
};

const getNotificationById = async (id: string) => {
    return await NotificationModel.findOne({ _id: id });
};

const getNotifications = async (userId: string) => {
    const notifications = await NotificationModel.find({ status: true, deleted: { $ne: userId } }).lean();
    return notifications.map((n) => ({
        _id: n._id,
        title: n.title,
        content: n.content,
        banner: n.banner,
        link: n.link,
        category: n.category,
        createdAt: n.createdAt,
        isRead: n.viewers.includes(userId)
    }));
};

const updateNotification = async (id: string, updateData: Partial<INotification>) => {
    return await NotificationModel.findOneAndUpdate({ _id: id }, updateData, { new: true });
};

const addNotificationViewer = async (id: string, userId: string) => {
    return await NotificationModel.findOneAndUpdate(
        { _id: id, viewers: { $ne: userId } },
        { $addToSet: { viewers: userId } },
        { new: true }
    );
};

const addNotificationDeleter = async (id: string, userId: string) => {
    return await NotificationModel.findOneAndUpdate(
        { _id: id, deleted: { $ne: userId } },
        { $addToSet: { deleted: userId } },
        { new: true }
    );
};

const deleteNotification = async (id: string) => {
    return await NotificationModel.findOneAndDelete({ _id: id });
};

export default {
    getNotificationById,
    createNotifcation,
    getNotifications,
    getNotificationList,
    deleteNotification,
    updateNotification,
    addNotificationViewer,
    addNotificationDeleter
};
