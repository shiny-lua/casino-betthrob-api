import mongoose, { Schema, Document } from 'mongoose';

import { toJSON, paginate } from '@utils/model-plugins';

export interface IBanner extends Document {
    _id: Schema.Types.ObjectId;
    image: string;
    order: number;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ModelSchema = new mongoose.Schema<IBanner>(
    {
        image: {
            type: String,
            required: true
        },
        status: {
            type: Boolean,
            default: true
        },
        order: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);
ModelSchema.plugin(paginate);
ModelSchema.index({
    order: 1,
    createdAt: 1,
    updatedAt: 1
});

const BannerModel = mongoose.model<IBanner>('banners', ModelSchema);

export default BannerModel;
