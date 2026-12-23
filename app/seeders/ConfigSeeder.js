const { Config } = require('../models');
const Redis = require('../connections/Redis');

module.exports = async () => {
    const configs = [
        {
            type: 'win_per_day',
            title: 'User wining per day',
            val: '3',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'referral_bonus_lv1',
            title: 'Referral Bonus for Level 1',
            val: '10',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'referral_bonus_lv2',
            title: 'Referral Bonus for Level 2',
            val: '5',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'referral_bonus_lv3',
            title: 'Referral Bonus for Level 3',
            val: '1',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'rank_point_lv1',
            title: 'Rank point for Level 1',
            val: '100',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'rank_point_lv2',
            title: 'Rank point for Level 2',
            val: '50',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'rank_point_lv3',
            title: 'Rank point for Level 3',
            val: '20',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'withdrawal_time_for_referral_bonus',
            title: 'Withdrawal time for referral bonus',
            val: '12:00:00-17:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'earn_interest_rate',
            title: 'Earn Interest rate per day',
            val: '1',
            description: '-',
            data_type: 'double'
        },
        {
            type: 'earn_interest_rate_per_year',
            title: 'Earn Interest rate per year',
            val: '1.35',
            description: '-',
            data_type: 'double'
        },
        {
            type: 'digital_agreement',
            title: 'Digital Agreement',
            val: '<p>This is the digital agreement</p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'ali_oss',
            title: 'OSS File Path',
            val: 'http://chinamainland.oss-cn-hongkong.aliyuncs.com',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'gold_price_changes',
            title: 'Gold Price Changes (%)',
            val: '3',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'gold_interest_rate',
            title: 'Gold Interest Rate',
            val: '0.01',
            description: '-',
            data_type: 'double'
        },
        {
            type: 'news_random_rankpoint',
            title: 'News random rank point',
            val: '[100,1000]',
            description: '-',
            data_type: 'array'
        },
        {
            type: 'sensitive_word',
            title: 'Sensitive Word',
            val: '[]',
            description: '-',
            data_type: 'array'
        },
        {
            type: 'deposit_time',
            title: 'Deposit Time',
            val: '08:00:00-18:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'can_deposit',
            title: 'Can Deposit',
            val: '0',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'can_withdraw',
            title: 'Can Withdraw',
            val: '0',
            description: '0:关闭   1:开通',
            data_type: 'boolean'
        },
        {
            type: 'customer_service_1',
            title: 'Customer Service 1',
            val: 'http://customer-service-1.com',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'customer_service_2',
            title: 'Customer Service 2',
            val: 'http://customer-service-2.com',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'popup_announcement',
            title: 'Popup Announcement',
            val: '<p>This is a popup announcement</p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'can_withdraw',
            title: 'Can Withdraw',
            val: '0',
            description: '0:关闭   1:开通',
            data_type: 'boolean'
        },
        {
            type: 'popup_announcement_1',
            title: 'Popup Announcement 1',
            val: '<p>This is a popup announcement</p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'withdraw_time',
            title: 'Withdraw Time',
            val: '10:00:00-17:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'masonic_package_description',
            title: '授权计划描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'masonic_package_period',
            title: '授权计划申报时间',
            val: '2026-04-20 00:00:00|2026-05-05 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'masonic_package_daily_release_qty',
            title: '授权计划每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'federal_reserve_gold_package_description',
            title: '联储黄金礼包描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'federal_reserve_gold_package_period',
            title: '联储黄金礼包申报时间',
            val: '2026-04-20 00:00:00|2026-05-05 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'federal_reserve_gold_package_daily_release_qty',
            title: '联储黄金礼包每日发放数量',
            val: '30000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'policy_package_description',
            title: '上合贡献政策描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'policy_package_period',
            title: '上合贡献政策申报时间',
            val: '2026-05-01 00:00:00|2026-05-10 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'policy_package_daily_release_qty',
            title: '上合贡献政策每日发放数量',
            val: '100000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'federal_reserve_gold_package_get_free_time',
            title: '联储黄金礼包免费领取时间',
            val: '2026-05-20 00:00:00|2026-06-15 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'shanghai_cooperation_description',
            title: '上海合作组织 - 描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'shanghai_cooperation_period',
            title: '上海合作组织 - 申报时间',
            val: '2026-05-28 00:00:00|2026-06-28 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'shanghai_cooperation_daily_release_qty',
            title: '上海合作组织 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'gold_appreciation_package_description',
            title: '黄金增值计划 - 描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'gold_appreciation_package_period',
            title: '黄金增值计划 - 申报时间',
            val: '2026-05-28 00:00:00|2026-06-28 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'gold_appreciation_package_daily_release_qty',
            title: '黄金增值计划 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'shanghai_cooperation_get_free_time',
            title: '上海合作组织免费领取时间',
            val: '2026-06-15 00:00:00|2026-06-30 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'get_free_product_type',
            title: '免费领取产品类型',
            val: '2',
            description: '1 - 联储 | 2 - 上海合作组织 | 3 - 黄金增值',
            data_type: 'integer'
        },
        {
            type: 'gold_appreciation_package_get_free_time',
            title: '黄金增值计划免费领取时间',
            val: '2026-06-15 00:00:00|2026-06-30 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'balance_transfer_on_off',
            title: '账户转账开关',
            val: '1',
            description: '0 - 关闭 | 1 - 开启',
            data_type: 'boolean'
        },
        {
            type: 'buy_product_on_off',
            title: '购买产品开关',
            val: '1',
            description: '0 - 关闭 | 1 - 开启',
            data_type: 'boolean'
        },
        {
            type: 'personal_reserve_package_description',
            title: '上合个人储备计划 - 描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'personal_reserve_package_period',
            title: '上合个人储备计划 - 申报时间',
            val: '2026-07-10 00:00:00|2026-07-12 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'personal_reserve_package_daily_release_qty',
            title: '上合个人储备计划 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'is_asset_treasure_active',
            title: '资产宝是否开关',
            val: '0',
            description: '0 - 关闭 | 1 - 开启',
            data_type: 'boolean'
        },
        {
            type: 'asset_distribution_package_period',
            title: '上合资产宝分发方案 - 申报时间',
            val: '2026-07-10 00:00:00|2026-07-12 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'asset_distribution_package_daily_release_qty',
            title: '上合资产宝分发方案 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'asset_daily_release_package_period',
            title: '资产宝日释放计划 - 申报时间',
            val: '2026-07-29 00:00:00|2026-08-02 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'asset_daily_release_package_daily_release_qty',
            title: '资产宝日释放计划 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'sco_interbank_package_period',
            title: '上合组织银联体 - 申报时间',
            val: '2026-08-18 00:00:00|2026-08-24 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'sco_interbank_package_description',
            title: '上合组织银联体 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'sco_interbank_package_can_transfer_to_balance',
            title: '上合组织银联体 - 是否可转入余额',
            val: '0',
            description: '0 - 不可转入 | 1 - 可转入',
            data_type: 'boolean'
        },
        {
            type: 'approval_fund_package_period',
            title: '银联体审批 - 申报时间',
            val: '2026-08-28 00:00:00|2026-09-01 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'approval_fund_package_description',
            title: '银联体审批 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'allocation_auth_package_period',
            title: '划拨授权 - 申报时间',
            val: '2026-09-03 00:00:00|2026-09-07 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'allocation_auth_package_description',
            title: '划拨授权 - 描述',
            val: '-',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'priority_queueing_package_period',
            title: '优先排列 - 申报时间',
            val: '2026-09-07 00:00:00|2026-09-15 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'priority_queueing_package_description',
            title: '优先排列 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'priority_queueing_15_min_add_qty',
            title: '优先排列 - 15分钟增加数量',
            val: '5',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'priority_queueing_processing_number',
            title: '优先排列 - 当前提款处理号',
            val: '0',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'priority_queueing_package_launch_time',
            title: '优先排列 - 发布时间',
            val: '2026-09-07 00:00:00',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'sharing_plan_package_description',
            title: '上合共享 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'sharing_plan_package_period',
            title: '上合共享 - 申报时间',
            val: '2026-09-22 00:00:00|2026-09-30 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'sharing_plan_package_daily_release_qty',
            title: '上合共享 - 每日发放数量',
            val: '150000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'new_chapter_package_description',
            title: '上合组织发展新篇章 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'new_chapter_package_period',
            title: '上合组织发展新篇章 - 申报时间',
            val: '2026-10-11 00:00:00|2026-10-20 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'new_chapter_package_daily_release_qty',
            title: '上合组织发展新篇章 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'shared_home_package_description',
            title: '共建共同家园计划 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'shared_home_package_period',
            title: '共建共同家园计划 - 申购时间',
            val: '2026-10-19 00:00:00|2026-10-25 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'shared_home_package_daily_release_qty',
            title: '共建共同家园计划 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'connectivity_theme_package_description',
            title: '上合互联互通计划 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'connectivity_theme_package_period',
            title: '上合互联互通计划 - 申购时间',
            val: '2026-11-06 00:00:00|2026-11-09 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'connectivity_theme_package_daily_release_qty',
            title: '上合互联互通计划 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'connectivity_theme_get_shared_home_id',
            title: '上合互联互通计划 - 获取共建共同家园计划ID',
            val: '1',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'connectivity_theme_package_gift_1',
            title: '上合互联互通计划 - 完成计划一、二、三',
            val: '12-13-14=16',
            description: '完成12、13、14 赠送16',
            data_type: 'string'
        },
        {
            type: 'connectivity_theme_package_gift_2',
            title: '上合互联互通计划 - 完成任意3份计划',
            val: '3=15',
            description: '完成任意3份计划 赠送15',
            data_type: 'string'
        },
        {
            type: 'strategy_contribution_package_description',
            title: '上合发展战略贡献 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'strategy_contribution_package_period',
            title: '上合发展战略贡献 - 申购时间',
            val: '2026-11-11 00:00:00|2026-11-17 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'strategy_contribution_package_daily_release_qty',
            title: '上合发展战略贡献 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'buy_strategy_contribution_packages_give_shared_home_package',
            title: '购买上合发展战略贡献计划赠送共建共同家园计划',
            val: '1-2-3-4|16',
            description: '格式：上合发展战略贡献ID(1-2-3-4)|共建共同家园计划ID(16)',
            data_type: 'string'
        },
        {
            type: 'economic_trade_package_description',
            title: '多边经贸合作措施计划 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'economic_trade_package_period',
            title: '多边经贸合作措施计划 - 申购时间',
            val: '2026-11-10 00:00:00|2026-11-14 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'economic_trade_package_daily_release_qty',
            title: '多边经贸合作措施计划 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'economic_trade_package_gift',
            title: '多边经贸合作措施计划 - 获赠计划',
            val: '1-2=4|2-3=5',
            description: '完成1、2 赠送4，完成2、3 赠送5',
            data_type: 'string'
        },
        {
            type: 'poverty_reduction_package_description',
            title: '上合组织减贫问题 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'poverty_reduction_package_period',
            title: '上合组织减贫问题 - 申购时间',
            val: '2026-11-26 00:00:00|2026-11-30 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'poverty_reduction_package_daily_release_qty',
            title: '上合组织减贫问题 - 每日发放数量',
            val: '200000',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'account_security_verification_description',
            title: '账户安全核查 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'account_security_verification_period',
            title: '账户安全核查 - 申购时间',
            val: '2026-12-03 00:00:00|2026-12-07 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'account_security_verification_fee',
            title: '账户安全核查 - 核查费用',
            val: '300',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'execution_disburment_description',
            title: '执行发放方案 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'execution_disburment_period',
            title: '执行发放方案 - 申购时间',
            val: '2026-12-08 00:00:00|2026-12-12 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'execution_confirmation_description',
            title: '执行确认 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'execution_confirmation_period',
            title: '执行确认 - 申购时间',
            val: '2026-12-15 00:00:00|2026-12-19 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'execution_confirmation_apply_fee',
            title: '执行确认 - 申请执行确认',
            val: '500',
            description: '-',
            data_type: 'integer'
        },
        {
            type: 'bonus_shared_package_description',
            title: '共享组织 - 描述',
            val: '<p></p>',
            description: '-',
            data_type: 'html'
        },
        {
            type: 'bonus_shared_package_period',
            title: '共享组织 - 申购时间',
            val: '2026-12-24 00:00:00|2026-12-30 23:59:59',
            description: '-',
            data_type: 'string'
        },
        {
            type: 'bonus_shared_package_daily_release_qty',
            title: '共享组织 - 每日发放数量',
            val: '300000',
            description: '-',
            data_type: 'integer'
        },
    ];

    const count = await Config.count();
    if (count == 0) {
        for (let index = 0; index < configs.length; index++) {
            const config = configs[index];
            await Redis.set(`${process.env.REDIS_PREFIX}_${config.type}`, config.val);
        }
        await Config.bulkCreate(configs);
        console.log('\x1b[32m%s\x1b[0m', '[Seeder] ConfigSeeder has been seeded successfully.');
    } else {
        const existingConfigs = await Config.findAll({ attributes: ['type', 'val'] });
        for (let index = 0; index < existingConfigs.length; index++) {
            const config = existingConfigs[index];
            await Redis.set(`${process.env.REDIS_PREFIX}_${config.type}`, config.val);
            console.log('\x1b[32m[Redis]\x1b[0m', `Config "${config.type}" loaded to Redis.`);
        }
        console.log('\x1b[32m%s\x1b[0m', '[Seeder] Config Data Exists.');
    }
}