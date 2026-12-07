const MyResponse = require('../../helpers/MyResponse');
let { validationResult } = require('express-validator');
const CommonHelper = require('../../helpers/CommonHelper');
const RedisHelper = require('../../helpers/RedisHelper');
const { Config } = require('../../models');
const { errLogger } = require('../../helpers/Logger');

class Controller {
    constructor (app) {
        this.commonHelper = new CommonHelper();
        this.redisHelper = new RedisHelper(app);
        this.ResCode = this.commonHelper.ResCode;
        this.adminLogger = this.commonHelper.adminLogger;
    }

    GET_FILE_PATH = async (req, res) => {
        try {
            let oss = await this.redisHelper.getValue('ali_oss');
            if (!oss) {
                const config = await Config.findOne({ where: { type: 'ali_oss' }, attributes: ['val'] });
                await this.redisHelper.setValue('ali_oss', config.val);
                oss = config.val;
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { path: oss });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    INDEX = async (req, res) => {
        try {
            const types = [
                // 'win_per_day',
                // 'referral_bonus_lv1',
                // 'referral_bonus_lv2',
                // 'referral_bonus_lv3',
                // 'rank_point_lv1',
                // 'rank_point_lv2',
                // 'rank_point_lv3',
                // 'withdrawal_time_for_referral_bonus',
                // 'earn_interest_rate',
                // 'earn_interest_rate_per_year',
                'digital_agreement',
                'ali_oss',
                'gold_price_changes',
                'gold_interest_rate',
                'news_random_rankpoint',
                'sensitive_word',
                'deposit_time',
                'customer_service_1',
                'customer_service_2',
                'can_deposit',
                'popup_announcement',
                'can_withdraw',
                'popup_announcement_1',
                'withdraw_time',
                // 'masonic_package_description',
                // 'masonic_package_period',
                // 'masonic_package_daily_release_qty',
                // 'federal_reserve_gold_package_description',
                // 'federal_reserve_gold_package_period',
                // 'federal_reserve_gold_package_daily_release_qty',
                // 'policy_package_descriptipn',
                // 'policy_package_period',
                // 'policy_package_daily_release_qty',
                // 'federal_reserve_gold_package_get_free_time',
                // 'shanghai_cooperation_description',
                // 'shanghai_cooperation_period',
                // 'shanghai_cooperation_daily_release_qty',
                // 'gold_appreciation_package_description',
                // 'gold_appreciation_package_period',
                // 'gold_appreciation_package_daily_release_qty',
                // 'shanghai_cooperation_get_free_time',
                // 'get_free_product_type',
                // 'gold_appreciation_package_get_free_time',
                'balance_transfer_on_off',
                'buy_product_on_off',
                // 'personal_reserve_package_description',
                // 'personal_reserve_package_period',
                // 'personal_reserve_package_daily_release_qty',
                // 'is_asset_treasure_active',
                // 'asset_distribution_package_period',
                // 'asset_daily_release_package_period',
                // 'asset_distribution_package_daily_release_qty',
                // 'asset_daily_release_package_daily_release_qty',
                // 'sco_interbank_package_period',
                // 'sco_interbank_package_description',
                // 'sco_interbank_package_can_transfer_to_balance',
                // 'approval_fund_package_period',
                // 'approval_fund_package_description',
                // 'allocation_auth_package_period',
                // 'allocation_auth_package_description',
                // 'priority_queueing_package_period',
                // 'priority_queueing_package_description',
                // 'priority_queueing_15_min_add_qty',
                // 'priority_queueing_processing_number',
                // 'priority_queueing_package_launch_time',
                'sharing_plan_package_description',
                'sharing_plan_package_period',
                'sharing_plan_package_daily_release_qty',
                'new_chapter_package_description',
                'new_chapter_package_period',
                'new_chapter_package_daily_release_qty',
                'shared_home_package_description',
                'shared_home_package_period',
                'shared_home_package_daily_release_qty',
                'connectivity_theme_package_description',
                'connectivity_theme_package_period',
                'connectivity_theme_package_daily_release_qty',
                'strategy_contribution_package_description',
                'strategy_contribution_package_period',
                'strategy_contribution_package_daily_release_qty',
                'buy_strategy_contribution_packages_give_shared_home_package',
                'economic_trade_package_description',
                'economic_trade_package_period',
                'economic_trade_package_daily_release_qty',
                'connectivity_theme_get_shared_home_id',
                'economic_trade_package_gift',
                'poverty_reduction_package_description',
                'poverty_reduction_package_period',
                'poverty_reduction_package_daily_release_qty',
                'connectivity_theme_package_gift_1',
                'connectivity_theme_package_gift_2',
                'account_security_verification_description',
                'account_security_verification_period',
                'account_security_verification_fee',
                'execution_disburment_description',
                'execution_disburment_period'
            ];
            const configs = await Config.findAll({
                // where: {
                //     type: types
                // }
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', configs);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { title, val, description } = req.body;
            const config = await Config.findByPk(req.params.id);
            if(!config) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, this.ResCode.NOT_FOUND.msg, {});
            }

            if (config.type === 'priority_queueing_processing_number') {
                const valError = [{ field: 'val', msg: '优先排列 - 当前提款处理号配置不可修改' }];
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
            }

            if((config.data_type == 'integer' || config.data_type == 'double') && typeof val !== 'number') {
                const valError = [{ field: 'val', msg: '值必须是数字' }];
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
            }
            if((config.data_type == 'string' || config.data_type == 'html') && typeof val !== 'string') {
                const valError = [{ field: 'val', msg: '值必须是字符串' }];
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
            }
            if(config.data_type == 'array' && !Array.isArray(val)) {
                const valError = [{ field: 'val', msg: '值必须是数组' }];
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
            }
            if(config.type === 'deposit_time' || config.type == 'withdraw_time' || config.type === 'withdrawal_time_for_referral_bonus') {
                // format 12:00:00-17:00:00
                if (!/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.test(val)) {
                    const valError = [{ field: 'val', msg: '值格式无效' }];
                    return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
                }
            }
            if (config.type === 'popup_announcement') {
                if (![0,1].includes(Number(description))) {
                    const descError = [{ field: 'description', msg: '描述字段值无效，必须是0或1' }];
                    return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, descError);
                }
                await this.redisHelper.setValue('is_show_popup', Number(description));
            }
            if (config.type === 'popup_announcement_1') {
                if (![0,1].includes(Number(description))) {
                    const descError = [{ field: 'description', msg: '描述字段值无效，必须是0或1' }];
                    return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, descError);
                }
                await this.redisHelper.setValue('is_show_popup_1', Number(description));
            }
            const timePeriodArr = ['masonic_package_period', 'federal_reserve_gold_package_period', 'policy_package_period', 'federal_reserve_gold_package_get_free_time', 'shanghai_cooperation_period', 'gold_appreciation_package_period', 'shanghai_cooperation_get_free_time', 'gold_appreciation_package_get_free_time'];
            if (timePeriodArr.includes(config.type)) {
                // 2026-04-20 00:00:00|2026-05-05 23:59:59
                if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\|\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(val)) {
                    const valError = [{ field: 'val', msg: '格式无效' }];
                    return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
                }
            }
            if (config.type === 'get_free_product_type' && ![1,2,3].includes(Number(val))) {
                const valError = [{ field: 'val', msg: '值无效，必须是1、2或3' }];
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
            }
            if (config.type === 'economic_trade_package_gift') {
                if (!/^\d+-\d+=\d+(\|\d+-\d+=\d+)*$/.test(val)) {
                    const valError = [{ field: 'val', msg: '格式无效，必须是形如 1-2=4|2-3=5' }];
                    return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, valError);
                }
            }

            let newVal = val;
            if (Array.isArray(val) || typeof val === 'object') {
                newVal = JSON.stringify(val);
            }
            
            await config.update({ title, val: newVal, description });
            await this.redisHelper.setValue(config.type, config.val);
            await this.adminLogger(req, 'Config', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[Config][UPDATE]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }
}

module.exports = Controller