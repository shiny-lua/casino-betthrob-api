import mongoose, { Document, Schema } from 'mongoose';

import { toJSON } from '@utils/model-plugins';

export interface ISetting extends Document {
    _id: Schema.Types.ObjectId;
    name: string;
    referralCodeCount: number;
    referralCommissionRate: number;
    vipLevel: {
        min: number;
        max: number;
        vip: number;
        name: string;
    }[];
    commission: {
        master: number;
        affiliate: number;
        subAffiliate: number;
    };
    rates: { [key: string]: number };
    createdAt: Date;
    updatedAt: Date;
}

const VipLevelSchema = new Schema({
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    vip: { type: Number, required: true },
    name: { type: String, required: true }
});

const ModelSchema = new mongoose.Schema<ISetting>(
    {
        name: {
            type: String,
            default: 'setting'
        },
        vipLevel: {
            type: [VipLevelSchema],
            required: true,
            default: [
                {
                    min: 0,
                    max: 1,
                    vip: 0,
                    name: 'iron'
                }
            ]
        },
        rates: {
            type: Object,
            default: {
                USD: 1
            }
        },
        commission: {
            type: Object,
            default: {
                master: 30,
                affiliate: 20,
                subAffiliate: 10
            }
        },
        referralCodeCount: {
            type: Number,
            default: 20
        },
        referralCommissionRate: {
            type: Number,
            default: 0.25
        }
    },
    { timestamps: true }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);

const SettingModel = mongoose.model<ISetting>('settings', ModelSchema);

export default SettingModel;
