// model
import SettingModel, { ISetting } from '@main/models/setting.model';

const getSetting = async () => {
    return await SettingModel.findOne({ name: 'setting' });
};

const updateSetting = async (data: Partial<ISetting>) => {
    return await SettingModel.findOneAndUpdate({ name: 'setting' }, data, { new: true });
};

export default {
    getSetting,
    updateSetting
};
