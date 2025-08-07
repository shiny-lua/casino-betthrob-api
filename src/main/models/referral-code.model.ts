import mongoose, { Document, Schema } from 'mongoose';

import { toJSON } from '@utils/model-plugins';

export interface IReferralCode extends Document {
    _id: Schema.Types.ObjectId;
    userId: Schema.Types.ObjectId;
    code: string;
    name: string;
    commissionRate: number;
    createdAt: Date;
    updatedAt: Date;
}

const ModelSchema = new mongoose.Schema<IReferralCode>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        code: {
            type: String,
            required: true
        },
        name: {
            type: String,
            default: ''
        },
        commissionRate: {
            type: Number,
            required: true
        }
    },
    { timestamps: true }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);
ModelSchema.index({ userId: 1, amount: 1, currency: 1, type: 1 });

const ReferralCodeModel = mongoose.model<IReferralCode>('referral-codes', ModelSchema);

export default ReferralCodeModel;
