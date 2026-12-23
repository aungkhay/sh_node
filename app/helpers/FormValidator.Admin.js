const { check } = require('express-validator');

exports.login = () => {
    return [
        check('phone', { msg: '手机号不能为空' }).not().isEmpty(),
        check('password', { msg: '密码不能为空' }).not().isEmpty(),
        check('uuid', { msg: 'UUID_REQUIRED' }).not().isEmpty(),
        check('verification_code', { msg: '验证码不能为空' }).not().isEmpty()
    ]
}

exports.update_config = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('val', { msg: '值不能为空' }).not().isEmpty(),
        check('description', { msg: '描述不能为空' }).not().isEmpty(),
    ]
}

exports.create_certificate = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('pic', { msg: '请上传图片' }).not().isEmpty(),
    ]
}

exports.update_certificate = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
    ]
}

exports.update_status = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .isInt({ min: 0, max: 1 }).withMessage('状态必须是0或1')
    ]
}

exports.update_impeach = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.create_info = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
        check('pic', { msg: '请上传他图片' }).not().isEmpty(),
    ]
}

exports.update_info = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
    ]
}

exports.update_inherit = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.get_oss_sign = () => {
    return [
        check('filename', { msg: '文件名不能为空' }).not().isEmpty(),
        check('content_type', { msg: '内容类型不能为空' }).not().isEmpty(),
    ]
}

exports.get_kyc_oss_sign = () => {
    return [
        check('user_id', { msg: '用户ID不能为空' }).not().isEmpty(),
        check('filename', { msg: '文件名不能为空' }).not().isEmpty(),
        check('content_type', { msg: '内容类型不能为空' }).not().isEmpty()
    ]
}

exports.update_kyc_pic_link = () => {
    return [
        check('pic_link', { msg: '图片链接不能为空' }).not().isEmpty(),
        check('user_id', { msg: '用户ID不能为空' }).not().isEmpty(),
        check('type', { msg: '付款方式类型不能为空' }).not().isEmpty()
            .bail()
            .isIn(['front', 'hold', 'back'])
            .withMessage('类型无效')
    ]
}

exports.get_payment_method_oss_sign = () => {
    return [
        check('user_id', { msg: '用户ID不能为空' }).not().isEmpty(),
        check('filename', { msg: '文件名不能为空' }).not().isEmpty(),
        check('content_type', { msg: '内容类型不能为空' }).not().isEmpty()
    ]
}

exports.update_payment_method_pic_link = () => {
    return [
        check('pic_link', { msg: '图片链接不能为空' }).not().isEmpty(),
        check('user_id', { msg: '用户ID不能为空' }).not().isEmpty(),
        check('method_type', { msg: '付款方式类型不能为空' }).not().isEmpty()
            .bail()
            .isIn(['bank_card_pic', 'ali_qr_code_pic', 'ali_home_page_screenshot'])
            .withMessage('付款方式类型无效')
    ]
}

exports.create_news = () => {
    return [
        check('type').not().isEmpty().withMessage('类型不能为空')
            .bail()
            .isNumeric()
            .withMessage('类型必须是数字')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('类型无效'),
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
        check('pic', { msg: '请上传图片' }).not().isEmpty(),
    ]
}

exports.update_news = () => {
    return [
        check('type').not().isEmpty().withMessage('类型不能为空')
            .bail()
            .isNumeric()
            .withMessage('类型必须是数字')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('类型无效'),
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
    ]
}

exports.update_news_status = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.create_noti = () => {
    return [
        check('type').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isNumeric()
            .withMessage('状态必须是数字')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
        // phone_numbers optional
        check('phone_numbers')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('手机号列表无效'),
    ]
}

exports.update_rank = () => {
    return [
        check('name')
            .optional({ checkFalsy: true }),
        check('number_of_impeach').not().isEmpty().withMessage('弹劾次数不能为空')
            .bail()
            .isNumeric()
            .withMessage('弹劾次数必须是数字'),
        check('point').not().isEmpty().withMessage('积分不能为空')
            .bail()
            .isNumeric()
            .withMessage('积分必须是数字'),
        check('allowance').not().isEmpty().withMessage('津贴不能为空')
            .bail()
            .isNumeric()
            .withMessage('津贴必须是数字'),
        check('allowance_rate').not().isEmpty().withMessage('津贴比例不能为空')
            .bail()
            .isNumeric()
            .withMessage('津贴比例必须是数字'),
        check('salary_rate').not().isEmpty().withMessage('工资比例不能为空')
            .bail()
            .isNumeric()
            .withMessage('工资比例必须是数字'),
        check('welcome_message').not().isEmpty().withMessage('欢迎语不能为空')
    ]
}

exports.update_reward_type = () => {
    return [
        check('total_count')
            .optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('每日总数必须为数字'),
        check('remain_count')
            .optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('剩余每日总数必须为数字'),
        check('range_min').not().isEmpty().withMessage('最小范围不能为空')
            .bail()
            .isInt({ min: 1, max: 100 }).withMessage('最小范围无效'),
        check('range_max').not().isEmpty().withMessage('最大范围不能为空')
            .bail()
            .isInt({ min: 1, max: 100 }).withMessage('最大范围无效'),
        check('amount_min')
            .optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最小金额必须为数字'),
        check('amount_max')
            .optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最大金额必须为数字'),
    ]
}

exports.set_as_energy_forum = () => {
    return [
        check('is_energy_forum').not().isEmpty().withMessage('值不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('值无效')
    ]
}

exports.create_referral_reward_setting = () => {
    return [
        check('name', { msg: '名称不能为空' }).not().isEmpty(),
        check('amount').not().isEmpty().withMessage('金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('金额必须是数字'),
        check('total_count').not().isEmpty().withMessage('总数不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('总数无效'),
    ]
}

exports.add_reward_record = () => {
    return [
        // user_id is optional
        // check('user_id')
        //     .optional({ checkFalsy: true })
        //     .isNumeric()
        //     .withMessage('用户ID必须是数字'),
        // phone_numbers array
        check('phone_numbers')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('手机号列表无效'),
        // is_all_user is optional
        check('is_all_user')
            .optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('是否所有用户值无效'),
        check('reward_id', { msg: '奖励类型ID不能为空' }).not().isEmpty()
            .bail()
            .isIn([1,2,3,4,6,7,8,9,10])
            .withMessage('奖励类型ID无效'),
        check('amount').not().isEmpty().withMessage('金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('金额必须是数字'),
    ]
}

exports.delete_multiple_rewards = () => {
    return [
        check('ids').not().isEmpty().withMessage('奖励记录ID不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('奖励记录ID无效'),
    ]
}

exports.update_ticket = () => {
    return [
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
    ]
}

exports.update_kyc_status = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.update_masonic_fund_status = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.approved_multiple_kyc = () => {
    return [
        check('ids').not().isEmpty().withMessage('用户ID不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('用户ID无效'),
    ]
}

exports.update_kyc = () => {
    return [
        check('nrc_name', { msg: '姓名不能为空' }).not().isEmpty(),
        check('nrc_number').not().isEmpty().withMessage('身份证号不能为空')
            .isLength({ min: 18, max: 18 }).withMessage('身份证号必须为18位'),
            // .custom(value => {
            //     const city = {
            //         11: '北京', 12: '天津', 13: '河北', 14: '山西', 15: '内蒙古',
            //         21: '辽宁', 22: '吉林', 23: '黑龙江', 31: '上海', 32: '江苏',
            //         33: '浙江', 34: '安徽', 35: '福建', 36: '江西', 37: '山东',
            //         41: '河南', 42: '湖北', 43: '湖南', 44: '广东', 45: '广西',
            //         46: '海南', 50: '重庆', 51: '四川', 52: '贵州', 53: '云南',
            //         54: '西藏', 61: '陕西', 62: '甘肃', 63: '青海', 64: '宁夏',
            //         65: '新疆', 71: '台湾', 81: '香港', 82: '澳门', 91: '国外'
            //     };
            //     // 身份证格式（18位）
            //     const idCardReg = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}(\d|X)$/i;
            //     if (!idCardReg.test(value)) {
            //         throw new Error('身份证号格式错误');
            //     }
            //     // 地区码
            //     if (!city[value.substring(0, 2)]) {
            //         throw new Error('身份证号格式错误');
            //     }
            //     // 校验位
            //     const factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
            //     const parity = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
                
            //     const chars = value.toUpperCase().split('');
            //     let sum = 0;
            //     for (let i = 0; i < 17; i++) {
            //         sum += parseInt(chars[i], 10) * factor[i];
            //     }

            //     const last = parity[sum % 11];

            //     if (last !== chars[17]) {
            //         throw new Error('身份证号格式错误');
            //     }

            //     return true;
            // }),
    ]
}

exports.win_whitelist = () => {
    return [
        check('win_per_day')
            .not().isEmpty().withMessage('值不能为空')
            .bail()
            .isNumeric()
            .withMessage('值必须是数字')
    ]
}

exports.change_password = () => {
    return [
        // check('login_password', { msg: '登录密码不能为空' }).not().isEmpty(),
        check('password')
            .not().isEmpty().withMessage('新密码不能为空')
            .isLength({ min: 8 }).withMessage('密码至少需要8个字符')
    ]
}

exports.change_payment_password = () => {
    return [
        check('payment_password')
            .not().isEmpty().withMessage('新支付密码不能为空')
            .isLength({ min: 8 }).withMessage('支付密码至少需要8个字符')
    ]
}

exports.update_agreement_status = () => {
    return [
        check('agreement_status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.update_political_vetting_status = () => {
    return [
        check('political_vetting_status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.gold_price_changes = () => {
    return [
        check('rate')
            .not().isEmpty().withMessage('储备持仓收益不能为空')
            .bail()
            .isFloat({ min: 0, max: 100 }).withMessage('储备持仓收益无效'),
        check('percentage')
            .not().isEmpty().withMessage('储备收益率不能为空')
            .bail()
            .isFloat({ min: 0, max: 100 }).withMessage('储备收益率无效'),
    ]
}

exports.update_transfer_status = () => {
    return [
        check('status')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn(['APPROVED', 'DENIED'])
            .withMessage('状态无效')
    ]
}

exports.create_redempt_code = () => {
    return [
        check('type').not().isEmpty().withMessage('类型不能为空')
            .bail()
            .isNumeric()
            .withMessage('类型必须是数字')
            .bail()
            .isIn([1, 2, 3, 4, 5])
            .withMessage('类型无效'),
        check('redempt_code', { msg: '兑换码不能为空' }).not().isEmpty(),
        check('phone', { msg: '手机号不能为空' }).not().isEmpty(),
        check('amount', { msg: '金额不能为空' }).not().isEmpty()
            .bail()
            .isNumeric()
            .withMessage('金额必须是数字'),
    ]
}

exports.update_wallet = () => {
    return [
        check('walletType')
            .not().isEmpty().withMessage('钱包类型不能为空')
            .bail()
            .isIn([1,2,3,4,5])
            .withMessage('钱包类型必须是 1、2、3、4 或 5'),
        check('addOrSubstract')
            .not().isEmpty().withMessage('操作类型不能为空')
            .bail()
            .isIn([1,2]) // 1 => add | 2 => substract
            .withMessage('操作类型必须是 1（增加） 或 2（减少）'),
        check('amount')
            .not().isEmpty().withMessage('金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('金额必须是数字'),
        check('isAddedDepositRecord')
            .optional()
            .isIn([0, 1])
            .withMessage('是否添加充值记录值无效'),
        check('description')
            .optional()
            .isString()
            .withMessage('描述必须是字符串'),
    ]
}

exports.update_contact_info = () => {
    return [
        check('contact_info', { msg: '联系信息不能为空' }).not().isEmpty(),
    ]
}

exports.update_priority_queue_number = () => {
    return [
        check('priority_queue_number')
            .not().isEmpty().withMessage('优先队列号不能为空')
            .bail()
            .isNumeric().withMessage('优先队列号必须是数字')
    ]
}

exports.set_can_transfer_wallet = () => {
    return [
        check('can_transfer_wallet')
            .not().isEmpty().withMessage('是否可以转账不能为空')
            .bail()
            .isIn([0, 1]).withMessage('是否可以转账值无效')
    ]
}

exports.spring_whitelist = () => {
    return [
        check('can_join_spring_event')
            .not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([0, 1]).withMessage('状态无效'),
        check('users').not().isEmpty().withMessage('用户列表不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('用户列表无效'),

        // phone_number
        check('users.*.phone_number')
            .notEmpty().withMessage('手机号不能为空')
            .bail()
            .isString().withMessage('手机号格式错误'),

        // day_7_rate
        check('users.*.day_7_rate')
            .optional()
            .isFloat({ min: 1, max: 100 })
            .withMessage('7天比例必须在 1~100 之间'),

        // day_14_rate
        check('users.*.day_14_rate')
            .optional()
            .isFloat({ min: 1, max: 100 })
            .withMessage('14天比例必须在 1~100 之间'),

        // day_21_rate
        check('users.*.day_21_rate')
            .optional()
            .isFloat({ min: 1, max: 100 })
            .withMessage('21天比例必须在 1~100 之间'),
        
        // is_check_downline_kyc
        check('users.*.is_check_downline_kyc')
            .optional()
            .isIn([0, 1])
            .withMessage('是否检查下线KYC状态值无效'),
    ]
}

exports.setup_2fa = () => {
    return [
        check('email', { msg: '邮箱不能为空' }).not().isEmpty().isEmail().withMessage('邮箱格式不正确'),
    ];
}

exports.enable_2fa = () => {
    return [
        check('token', { msg: 'Token不能为空' }).not().isEmpty(),
    ];
}

exports.update_bank = () => {
    return [
        check('bank_card_number', { msg: '银行卡号不能为空' }).not().isEmpty(),
        check('bank_card_name', { msg: '开户姓名不能为空' }).not().isEmpty(),
        check('bank_card_phone_number')
            .not().isEmpty().withMessage('预留手机号不能为空')
            .isLength({ min: 11, max: 11 }).withMessage('手机号必须为11位数字'),
        check('open_bank_name', { msg: '开户银行不能为空' }).not().isEmpty(),
    ];
}

exports.update_alipay = () => {
    return [
        check('ali_account_name', { msg: '支付宝姓名不能为空' }).not().isEmpty(),   
        check('ali_account_number', { msg: '支付宝账号不能为空' }).not().isEmpty(),
    ];
}

exports.update_fenxiang = () => {
    return [
        check('fenxiang_account_name', { msg: '分享生活姓名不能为空' }).not().isEmpty(),   
        check('fenxiang_account_number', { msg: '分享生活账号不能为空' }).not().isEmpty(),
    ];
}

exports.verify_kyc = () => {
    return [
        check('nrc_name', { msg: '姓名不能为空' }).not().isEmpty(),
        check('nrc_number').not().isEmpty().withMessage('身份证号不能为空')
            .isLength({ min: 18, max: 18 }).withMessage('身份证号必须为18位')
            .custom(value => {
                const city = {
                    11: '北京', 12: '天津', 13: '河北', 14: '山西', 15: '内蒙古',
                    21: '辽宁', 22: '吉林', 23: '黑龙江', 31: '上海', 32: '江苏',
                    33: '浙江', 34: '安徽', 35: '福建', 36: '江西', 37: '山东',
                    41: '河南', 42: '湖北', 43: '湖南', 44: '广东', 45: '广西',
                    46: '海南', 50: '重庆', 51: '四川', 52: '贵州', 53: '云南',
                    54: '西藏', 61: '陕西', 62: '甘肃', 63: '青海', 64: '宁夏',
                    65: '新疆', 71: '台湾', 81: '香港', 82: '澳门', 91: '国外'
                };
                // 身份证格式（18位）
                const idCardReg = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}(\d|X)$/i;
                if (!idCardReg.test(value)) {
                    throw new Error('身份证号格式错误');
                }
                // 地区码
                if (!city[value.substring(0, 2)]) {
                    throw new Error('身份证号格式错误');
                }
                // 校验位
                const factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
                const parity = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
                
                const chars = value.toUpperCase().split('');
                let sum = 0;
                for (let i = 0; i < 17; i++) {
                    sum += parseInt(chars[i], 10) * factor[i];
                }

                const last = parity[sum % 11];

                if (last !== chars[17]) {
                    throw new Error('身份证号格式错误');
                }

                return true;
            }),
        check('nrc_front_pic', { msg: '请上传身份证正面照片' }).not().isEmpty(),
        check('nrc_back_pic', { msg: '请上传身份证背面照片' }).not().isEmpty(),
        check('nrc_hold_pic', { msg: '请上传手持身份证照片' }).not().isEmpty(),
    ]
}

exports.assign_roles = () => {
    return [
        check('roleIds').not().isEmpty().withMessage('角色ID不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('角色ID无效'),
    ]
}

exports.create_role = () => {
    return [
        check('code', { msg: '角色代码不能为空' }).not().isEmpty(),
        check('name', { msg: '角色名称不能为空' }).not().isEmpty(),
    ]
}

exports.update_role = () => {
    return [
        check('name', { msg: '角色名称不能为空' }).not().isEmpty(),
    ]
}

exports.assign_permissions = () => {
    return [
        check('permissionIds').not().isEmpty().withMessage('权限ID不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('权限ID无效'),
    ]
}

exports.export_withdraw_by_phones = () => {
    return [
        check('phone_numbers').not().isEmpty().withMessage('手机号列表不能为空')
            .bail()
            .isArray({ min: 1 }).withMessage('手机号列表无效'),
    ]
}

exports.give_repair_card = () => {
    return [
        check('phone', { msg: '手机号不能为空' }).not().isEmpty(),
    ]
}

exports.create_channel = () => {
    return [
        check('merchant_id', { msg: '商户ID不能为空' }).not().isEmpty(),
        check('payment_method').not().isEmpty().withMessage('充值方式不能为空')
            .bail()
            .isNumeric()
            .withMessage('充值方式必须是数字')
            .bail()
            .isIn([1, 2, 3, 4, 5, 6]).withMessage('充值方式必须是 1 到 6 之间'),
        check('merchant_channel', { msg: '商户通道不能为空' }).not().isEmpty(),
        check('channel_name', { msg: '通道名称不能为空' }).not().isEmpty(),
        check('min_amount').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最小金额必须是数字'),
        check('max_amount').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最大金额必须是数字'),
    ]
}

exports.create_withdraw_channel = () => {
    return [
        check('merchant_id', { msg: '商户ID不能为空' }).not().isEmpty(),
        check('withdraw_method').not().isEmpty().withMessage('提现方式不能为空')
            .bail()
            .isNumeric()
            .withMessage('提现方式必须是数字')
            .bail()
            .isIn([1,2]).withMessage('提现方式必须是 1 或 2'),
        check('merchant_channel', { msg: '商户通道不能为空' }).not().isEmpty(),
        check('channel_name', { msg: '通道名称不能为空' }).not().isEmpty(),
        check('min_amount').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最小金额必须是数字'),
        check('max_amount').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('最大金额必须是数字'),
    ]
}

exports.update_withdraw_merchant = () => {
    return [
        check('withdraw_count').not().isEmpty().withMessage('提现次数不能为空')
            .bail()
            .isNumeric()
            .withMessage('提现次数必须是数字'),
        check('remain_count').not().isEmpty().withMessage('剩余次数不能为空')
            .bail()
            .isNumeric()
            .withMessage('剩余次数必须是数字'),
    ]
}

exports.send_withdraw_to_third_party = () => {
    return [
        check('sendCount').not().isEmpty().withMessage('发送次数不能为空')
            .bail()
            .isNumeric()
            .withMessage('发送次数必须是数字'),
        check('withdrawDate').not().isEmpty().withMessage('提现日期不能为空')
            .bail()
            .isISO8601().withMessage('提现日期必须是有效的日期格式'),
    ]
}

exports.sort_channel = () => {
    return [
        check('sort').not().isEmpty().withMessage('排序顺序不能为空')
            .bail()
            .isInt({ min: 0 }).withMessage('排序顺序必须是非负整数'),
    ]
}

exports.update_masonic_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('daily_earn').not().isEmpty().withMessage('终身日收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('终身日收益必须是数字'),
        // masonic_fund optional
        check('masonic_fund').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('法老基金必须是数字'),
        
        // is_release_authorize_letter (0, 1)
        check('is_release_authorize_letter').not().isEmpty().withMessage('是否发布授权书不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否发布授权书值无效'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_federal_reserve_gold_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // reserve_earn 储备收益
        check('reserve_earn').not().isEmpty().withMessage('储备收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('储备收益必须是数字'),
        // personal_gold 个人黄金(g)
        check('personal_gold').not().isEmpty().withMessage('个人黄金不能为空')
            .bail()
            .isNumeric()
            .withMessage('个人黄金必须是数字'),
        // masonic_fund optional
        check('masonic_fund').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('共济基金必须是数字'),
        // is_release_authorize_letter (0, 1)
        check('is_release_authorize_letter').not().isEmpty().withMessage('是否发布授权书不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否发布授权书值无效'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('can_new_registered_user_get_free').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('新注册用户是否可以免费领取无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.update_policy_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('daily_earn').not().isEmpty().withMessage('终身日收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('终身日收益必须是数字'),
        // masonic_fund optional
        check('masonic_fund').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('法老基金必须是数字'),
        
        // is_release_authorize_letter (0, 1)
        check('is_release_authorize_letter').not().isEmpty().withMessage('是否发布授权书不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否发布授权书值无效'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_shanghai_cooperation = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        // period
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('exchange_value').not().isEmpty().withMessage('兑换价值不能为空')
            .bail()
            .isNumeric()
            .withMessage('兑换价值必须是数字'),
        // masonic_fund optional
        check('masonic_fund').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('法老基金必须是数字'),
        // coin 实体纪念币
        check('coin').not().isEmpty().withMessage('实体纪念币不能为空')
            .bail()
            .isNumeric()
            .withMessage('实体纪念币必须是数字'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('can_new_registered_user_get_free').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('新注册用户是否可以免费领取无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_meeting = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('cover', { msg: '请上传封面' }).not().isEmpty(),
        check('speaker', { msg: '宣讲员不能为空' }).not().isEmpty(),
        check('start_time', { msg: '开始时间不能为空' }).not().isEmpty(),
        check('location', { msg: '地点不能为空' }).not().isEmpty(),
        check('link', { msg: '链接不能为空' }).not().isEmpty(),
        check('is_active').not().isEmpty().withMessage('激活状态不能为空')
            .bail()
            .isIn([0, 1, 2])
            .withMessage('激活状态值无效'),
        check('meeting_code', { msg: '福利码不能为空' }).not().isEmpty(),
        check('total_release_code', { msg: '总发布数量不能为空' }).not().isEmpty()
            .bail()
            .isNumeric()
            .withMessage('总发布数量必须是数字')
    ]
}

exports.update_authorization_letter = () => {
    return [
        check('title', { msg: '标题不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('gold_count').not().isEmpty().withMessage('黄金数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('黄金数量必须是数字'),
        check('content', { msg: '内容不能为空' }).not().isEmpty(),
        check('can_buy').not().isEmpty().withMessage('是否可购买不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否可购买值无效'),
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('状态值无效'),
    ]
}

exports.create_gold_appreciation_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // reserve_earn 储备收益
        check('reserve_earn').not().isEmpty().withMessage('储备收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('储备收益必须是数字'),
        check('release_reserve_earn_at').not().isEmpty().withMessage('储备收益释放时间不能为空')
            .bail()
            .isNumeric()
            .withMessage('储备收益释放时间必须是数字'),
        // gold_appreciation_earn 黄金增值金
        check('gold_appreciation_earn').not().isEmpty().withMessage('黄金增值金不能为空')
            .bail()
            .isNumeric()
            .withMessage('黄金增值金必须是数字'),
        // is_release_authorize_letter (0, 1)
        check('is_release_authorize_letter').not().isEmpty().withMessage('是否发布授权书不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否发布授权书值无效'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // is_send_other_package 是否赠送其他产品, 仅在buy_one_get_quantity大于0时有效
        check('is_send_other_package').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('是否赠送其他产品值无效'),
        // send_other_package_id 购买本产品后赠送的其他产品ID, 仅在buy_one_get_quantity大于0时有效
        check('send_other_package_id').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('赠送的其他产品ID必须是数字'),
        // can_exchange_fragment
        check('can_exchange_fragment').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('是否可以兑换碎片值无效'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('can_new_registered_user_get_free').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('新注册用户是否可以免费领取无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_personal_reserve_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // reserve_earn 储备收益
        check('reserve_earn').not().isEmpty().withMessage('储备收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('储备收益必须是数字'),
        check('release_earn_count').not().isEmpty().withMessage('发放次数不能为空')
            .bail()
            .isNumeric()
            .withMessage('发放次数必须是数字'),
        // release_personal_gold_rate 个人黄金释放比例
        check('release_personal_gold_rate').not().isEmpty().withMessage('个人黄金释放比例不能为空')
            .bail()
            .isNumeric()
            .withMessage('个人黄金释放比例必须是数字'),
        // is_release_authorize_letter (0, 1)
        check('is_release_authorize_letter').not().isEmpty().withMessage('是否发放授权书不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否发放授权书值无效'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('can_new_registered_user_get_free').optional({ checkFalsy: true })
            .isIn([0, 1])
            .withMessage('新注册用户是否可以免费领取无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_asset_distribution_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('release_extra_distribution_period').not().isEmpty().withMessage('额外分配周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('额外分配周期必须是正整数'),
        check('group_identifier_number').not().isEmpty().withMessage('组标识符编号不能为空')
            .bail()
            .isNumeric()
            .withMessage('组标识符编号必须是数字'),
        // 资产宝资金
        check('asset_fund').not().isEmpty().withMessage('资产宝资金不能为空')
            .bail()
            .isNumeric()
            .withMessage('资产宝资金必须是数字'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_asset_earn_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('价格不能为空')
            .bail()
            .isNumeric()
            .withMessage('价格必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // 资产宝资金
        check('asset_fund').not().isEmpty().withMessage('资产宝资金不能为空')
            .bail()
            .isNumeric()
            .withMessage('资产宝资金必须是数字'),
        // 每日收益
        check('daily_earn').not().isEmpty().withMessage('每日收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('每日收益必须是数字'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_asset_daily_release_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('认购金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('认购金额必须是数字'),
        check('release_price_after_day').not().isEmpty().withMessage('认购后第几天开始释放不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('认购后第几天开始释放必须是正整数'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('group_identifier_number').not().isEmpty().withMessage('组标识符编号不能为空')
            .bail()
            .isNumeric()
            .withMessage('组标识符编号必须是数字'),
        check('is_free_release_package').not().isEmpty().withMessage('是否免费释放产品不能为空')
            .bail()
            .isIn([0, 1])
            .withMessage('是否免费释放产品值无效'),
        // 每日释放
        check('daily_earn').not().isEmpty().withMessage('每日释放不能为空')
            .bail()
            .isNumeric()
            .withMessage('每日释放必须是数字'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_sco_interbank_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('清验资金不能为空')
            .bail()
            .isNumeric()
            .withMessage('清验资金必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('transfer_out_assets_rate').not().isEmpty().withMessage('转出资产宝余额 (%)不能为空')
            .bail()
            .isNumeric()
            .withMessage('转出资产宝余额 (%)必须是数字'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_approval_fund_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('审批费不能为空')
            .bail()
            .isNumeric()
            .withMessage('审批费必须是数字'),
        check('approval_fund').not().isEmpty().withMessage('审批资金不能为空')
            .bail()
            .isNumeric()
            .withMessage('审批资金必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_allocation_auth_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('授权费不能为空')
            .bail()
            .isNumeric()
            .withMessage('授权费必须是数字'),
        check('auth_amount').not().isEmpty().withMessage('授权额度不能为空')
            .bail()
            .isNumeric()
            .withMessage('授权额度必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // purchase_limit (NONE,DAILY,TOTAL)
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('购买数量限制必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.update_allocation_auth_bank_info = () => {
    return [
        // card_name, card_number, bank_name
        check('card_name').not().isEmpty().withMessage('姓名不能为空'),
        check('card_number').not().isEmpty().withMessage('卡号不能为空'),
        check('bank_name').not().isEmpty().withMessage('银行不能为空'),
    ]
}

exports.create_priority_queueing_package = () => {
    return [
        check('product_name').not().isEmpty().withMessage('产品名称不能为空'),
        check('price').not().isEmpty().withMessage('申请费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申请费必须是数字'),
        check('queue_amount').not().isEmpty().withMessage('优先排列不能为空')
            .bail()
            .isNumeric()
            .withMessage('优先排列必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_sharing_plan_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('daily_earn').not().isEmpty().withMessage('每日收益不能为空')
            .bail()
            .isNumeric()
            .withMessage('每日收益必须是数字'),
        check('share_amount').not().isEmpty().withMessage('上合共享金不能为空')
            .bail()
            .isNumeric()
            .withMessage('上合共享金必须是数字'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.release_earn_new_chapter = () => {
    return [
        check('type').not().isEmpty().withMessage('类型不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('类型无效')
    ]
}

exports.create_new_chapter_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        check('share_dev_fund').not().isEmpty().withMessage('共享发展金不能为空')
            .bail()
            .isNumeric()
            .withMessage('共享发展金必须是数字'),
        check('share_amount').not().isEmpty().withMessage('上合共享金不能为空')
            .bail()
            .isNumeric()
            .withMessage('上合共享金必须是数字'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_shared_home_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('total_month').not().isEmpty().withMessage('总月数不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('总月数必须是正整数'),
        check('earn_count_per_month').not().isEmpty().withMessage('计划收益时间不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('计划收益时间必须是正整数'),
        check('earn_amount_per_count').not().isEmpty().withMessage('每次收益金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('每次收益金额必须是数字'),
        check('total_earn_amount').not().isEmpty().withMessage('计划收益总额不能为空')
            .bail()
            .isNumeric()
            .withMessage('计划收益总额必须是数字'),
        check('share_amount').not().isEmpty().withMessage('上合共享金不能为空')
            .bail()
            .isNumeric()
            .withMessage('上合共享金必须是数字'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_connectivity_theme_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('period').not().isEmpty().withMessage('发放周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('发放周期必须是正整数'),
        check('connectivity_amount').not().isEmpty().withMessage('互联互通金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('互联互通金必须是正整数'),
        check('request_investment_period').not().isEmpty().withMessage('审核周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('审核周期必须是正整数'),
        check('investment_amount').not().isEmpty().withMessage('优质投资金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('优质投资金必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_strategy_contribution_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('period').not().isEmpty().withMessage('缴纳周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('缴纳周期必须是正整数'),
        check('payment_per_period').not().isEmpty().withMessage('每期缴纳金额不能为空')
            .bail()
            .isNumeric()
            .withMessage('每期缴纳金额必须是数字'),
        check('contribute_amount').not().isEmpty().withMessage('战略贡献金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('战略贡献金必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_economic_trade_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        // release_count 发放次数
        check('release_count').not().isEmpty().withMessage('发放次数不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('发放次数必须是正整数'),
        check('release_period').not().isEmpty().withMessage('发放周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('发放周期必须是正整数'),
        // trade_allowance 多边经贸金
        check('trade_allowance').not().isEmpty().withMessage('多边经贸金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('多边经贸金必须是正整数'),
        // annual_allowance 年度补助金
        check('annual_allowance').not().isEmpty().withMessage('年度补助金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('年度补助金必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_poverty_reduction_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申报费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申报费必须是数字'),
        check('period').not().isEmpty().withMessage('周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('周期必须是正整数'),
        // reduction_amount 上合减贫金
        check('reduction_amount').not().isEmpty().withMessage('上合减贫金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('上合减贫金必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.edit_account_security_verification = () => {
    return [
        // kyc_name
        check('kyc_name', { msg: '身份信息-姓名不能为空' }).not().isEmpty(),
        // kyc_number
        check('kyc_number', { msg: '身份证号不能为空' }).not().isEmpty(),
        // kyc_phone
        check('kyc_phone', { msg: '身份信息-手机号不能为空' }).not().isEmpty(),
        // platform_account
        check('platform_account', { msg: '平台账号不能为空' }).not().isEmpty(),
        // platform_name
        check('platform_name', { msg: '平台姓名不能为空' }).not().isEmpty(),
        // bank_user_name
        check('bank_user_name', { msg: '银行账户姓名不能为空' }).not().isEmpty(),
        // bank_account_number
        check('bank_account_number', { msg: '银行卡号不能为空' }).not().isEmpty(),
        // bank_name
        check('bank_name', { msg: '开户行不能为空' }).not().isEmpty(),
        // verify_status 0-未核查, 1-已核查, 2-核查失败 optional
        check('verify_status')
            .optional({ checkFalsy: true })
            .isIn([0, 1, 2])
            .withMessage('核查状态无效')

    ]
}

exports.approved_multiple_account_security_verification = () => {
    return [
        // ids or is_approved_all
        check('ids').optional({ checkFalsy: true }).isArray({ min: 1 }).withMessage('请选择要批准的记录'),
        check('is_approved_all').optional({ checkFalsy: true }).isBoolean().withMessage('是否批准全部必须是布尔值')
    ]
}

exports.create_execution_disburment_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申报费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申报费必须是数字'),
        // reduction_amount 上合减贫金
        check('disburment_amount').not().isEmpty().withMessage('执行发放金额不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('执行发放金额必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}

exports.create_bonus_shared_package = () => {
    return [
        check('product_name', { msg: '产品名称不能为空' }).not().isEmpty(),
        check('price').not().isEmpty().withMessage('申购费不能为空')
            .bail()
            .isNumeric()
            .withMessage('申购费必须是数字'),
        check('period').not().isEmpty().withMessage('发放周期不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('发放周期必须是正整数'),
        check('shared_bonus').not().isEmpty().withMessage('共享组织红利金不能为空')
            .bail()
            .isInt({ min: 1 }).withMessage('共享组织红利金必须是正整数'),
        // perchase_limit 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
        check('purchase_limit').not().isEmpty().withMessage('购买限制不能为空')
            .bail()
            .isIn(['NONE', 'DAILY', 'TOTAL'])
            .withMessage('购买限制无效'),
        // quantity_limit 限购数量
        check('quantity_limit').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('限购数量必须是数字'),
        // total_quantity
        check('total_quantity').not().isEmpty().withMessage('总数量不能为空')
            .bail()
            .isNumeric()
            .withMessage('总数量必须是数字'),
        // buy_one_get_quantity 
        check('buy_one_get_quantity').optional({ checkFalsy: true })
            .isNumeric()
            .withMessage('买一赠一数量必须是数字'),
        // status 1-在售, 2-下架, 3-售罄
        check('status').not().isEmpty().withMessage('状态不能为空')
            .bail()
            .isIn([1, 2, 3])
            .withMessage('状态无效'),
        // tag optional => array ['NEW', 'HOT', 'RECOMMENDED']
        check('tag')
            .optional({ checkFalsy: true })
            .isArray({ min: 1 })
            .withMessage('标签必须是数组')
    ]
}