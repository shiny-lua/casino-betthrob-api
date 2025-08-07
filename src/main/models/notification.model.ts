import mongoose, { Document, Schema } from 'mongoose';

import { toJSON } from '@utils/model-plugins';

export interface INotification extends Document {
    _id: Schema.Types.ObjectId;
    title: string;
    content: string;
    banner: string;
    status: boolean;
    link: string;
    category: string;
    viewers: string[];
    deleted: string[];
    createdAt: Date;
    updatedAt: Date;
}

const ModelSchema = new mongoose.Schema<INotification>(
    {
        title: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: true
        },
        status: {
            type: Boolean,
            default: true
        },
        banner: {
            type: String,
            default: ''
        },
        link: {
            type: String,
            default: ''
        },
        category: {
            type: String,
            required: true
        },
        viewers: {
            type: [String],
            default: []
        },
        deleted: {
            type: [String],
            default: []
        }
    },
    { timestamps: true }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);
ModelSchema.index({ createdAt: 1, updatedAt: 1 });

const NotificationModel = mongoose.model<INotification>('notifications', ModelSchema);

export default NotificationModel;
