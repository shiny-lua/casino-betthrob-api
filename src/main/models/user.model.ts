import bcrypt from 'bcryptjs';
import mongoose, { Model, Schema, Document } from 'mongoose';

import { toJSON, paginate } from '@utils/model-plugins';
import { ROLE_OPTION, STATUS_OPTION } from '@config/static';

export interface IUser extends Document {
    _id: Schema.Types.ObjectId;
    email: string;
    phone: string;
    username: string;
    role: string;
    avatar: string;
    firstName: string;
    lastName: string;
    country: {
        code: string;
        name: string;
    };
    emailVerified: boolean;
    phoneVerified: boolean;
    kycVerified: boolean;
    depositCount: number;
    currencyId: Schema.Types.ObjectId;
    invitorId: Schema.Types.ObjectId;
    inviteCode: string;
    path: string[];
    status: string;
    currency: string;
    password: string;
    referralInit: boolean;
    affiliateInit: boolean;
    createdAt: Date;
    updatedAt: Date;
    isPasswordMatch: (password: string) => Promise<boolean>;
}

interface IUserModel extends Model<IUser> {
    isUsernameTaken: (username: string, excludeUserId?: string) => Promise<boolean>;
    isEmailTaken: (emial: string, excludeUserId?: string) => Promise<boolean>;
    isPhoneTaken: (phone: string, excludeUserId?: string) => Promise<boolean>;
    paginate: (filter: object, options?: object) => Promise<boolean>;
}

const ModelSchema = new mongoose.Schema<IUser, IUserModel>(
    {
        username: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true,
            required: true
        },
        email: {
            type: String,
            trim: true,
            required: true
        },
        phone: {
            type: String,
            trim: true,
            default: ''
        },
        firstName: {
            type: String,
            trim: true,
            default: ''
        },
        lastName: {
            type: String,
            trim: true,
            default: ''
        },
        currencyId: {
            type: Schema.Types.ObjectId,
            ref: 'currencies'
        },
        country: {
            code: {
                type: String
            },
            name: {
                type: String
            }
        },
        emailVerified: {
            type: Boolean,
            default: false
        },
        phoneVerified: {
            type: Boolean,
            default: false
        },
        kycVerified: {
            type: Boolean,
            default: false
        },
        depositCount: {
            type: Number,
            default: 0
        },
        currency: {
            type: String,
            required: true
        },
        invitorId: {
            type: Schema.Types.ObjectId
        },
        inviteCode: {
            type: String
        },
        affiliateInit: {
            type: Boolean,
            default: false
        },
        referralInit: {
            type: Boolean,
            default: false
        },
        path: {
            type: [String],
            default: []
        },
        avatar: {
            type: String,
            default: 'avatar1.png'
        },
        status: {
            type: String,
            enum: {
                values: STATUS_OPTION,
                message: '{VALUE} status is not supported.'
            },
            default: STATUS_OPTION[0]
        },
        role: {
            type: String,
            enum: {
                values: ROLE_OPTION,
                message: '{VALUE} status is not supported.'
            },
            required: true
        },
        password: {
            type: String,
            required: true,
            trim: true,
            minlength: 6,
            private: true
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
    username: 1,
    email: 1,
    phone: 1,
    status: 1,
    invitorId: 1,
    inviteCode: 1,
    emailVerified: 1,
    phoneVerified: 1,
    kycVerified: 1,
    depositCount: 1,
    currency: 1,
    createdAt: 1,
    updatedAt: 1
});

ModelSchema.statics.isUsernameTaken = async function (username: string, excludeUserId?: string) {
    const user = await this.findOne({ username, _id: { $ne: excludeUserId } });
    return !!user;
};

ModelSchema.statics.isEmailTaken = async function (email: string, excludeUserId?: string) {
    const user = await this.findOne({ email, _id: { $ne: excludeUserId } });
    return !!user;
};

ModelSchema.statics.isPhoneTaken = async function (phone: string, excludeUserId?: string) {
    const user = await this.findOne({ phone, _id: { $ne: excludeUserId } });
    return !!user;
};

ModelSchema.methods.isPasswordMatch = async function (password: string) {
    return await bcrypt.compare(password, this.password);
};

ModelSchema.pre<IUser>('save', async function (next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 8);
    }
    next();
});

const UserModel = mongoose.model<IUser, IUserModel>('users', ModelSchema);

export default UserModel;
