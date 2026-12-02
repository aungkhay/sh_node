const { Model, DataTypes } = require('sequelize');
const sequelize = require('../connections/Mysql');
const Rank = require('./Rank');

// const PROTECTED_ATTRIBUTES = ['password', 'deletedAt'];
const PROTECTED_ATTRIBUTES = ['deletedAt'];
class User extends Model {
    toJSON() {
        // hide protected fields
        let attributes = Object.assign({}, this.get())
        for (let a of PROTECTED_ATTRIBUTES) {
            delete attributes[a]
        }
        if (attributes.reserve_fund !== undefined)
            attributes.reserve_fund = Number(attributes.reserve_fund);
        if (attributes.balance !== undefined)
            attributes.balance = Number(attributes.balance);
        if (attributes.referral_bonus !== undefined)
            attributes.referral_bonus = Number(attributes.referral_bonus);
        if (attributes.masonic_fund !== undefined)
            attributes.masonic_fund = Number(attributes.masonic_fund);
        if (attributes.rank_allowance !== undefined)
            attributes.rank_allowance = Number(attributes.rank_allowance);
        if (attributes.freeze_allowance !== undefined)
            attributes.freeze_allowance = Number(attributes.freeze_allowance);
        if (attributes.earn !== undefined)
            attributes.earn = Number(attributes.earn);
        if (attributes.gold !== undefined)
            attributes.gold = Number(attributes.gold);
        if (attributes.gold_interest !== undefined)
            attributes.gold_interest = Number(attributes.gold_interest);
        if (attributes.rank_point !== undefined)
            attributes.rank_point = Number(attributes.rank_point);
        if (attributes.level_up_pay !== undefined)
            attributes.level_up_pay = Number(attributes.level_up_pay);
        if (attributes.sharing_amount !== undefined)
            attributes.sharing_amount = Number(attributes.sharing_amount);
        return attributes
    }
}

User.init({
    id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
    },
    type: {
        type: DataTypes.INTEGER,
        defaultValue: '2',
        comment: '1 => Admin | 2 => User'
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    serial_number: {
        type: DataTypes.STRING(14),
        allowNull: true,
    },
    top_account_id: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Top level account',
    },
    phone_number: {
        type: DataTypes.STRING(11),
        allowNull: false,
        unique: true,
        validate: {
            is: /^\d{11}$/,
        },
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    payment_password: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    invite_code: {
        type: DataTypes.STRING(13),
        allowNull: false,
        unique: true,
    },
    parent_id: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'The user who invited this one',
    },
    relation: {
        type: DataTypes.STRING(333),
        allowNull: true,
        comment: 'Full invitation chain path',
    },
    reserve_fund: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '储备金'
    },
    balance: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '余额'
    },
    referral_bonus: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '推荐金'
    },
    masonic_fund: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 2000000,
        comment: '共济基金'
    },
    repurchase_fund: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '礼包回购金'
    },
    rank_allowance: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '军职津贴'
    },
    freeze_allowance: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '预压津贴'
    },
    earn: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '余额宝'
    },
    earn_out_limit: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '余额宝提现限额'
    },
    gold: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '黄金数'
    },
    gold_interest: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '黄金利息'
    },
    total_gold_count: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '总黄金数'
    },
    total_gold_count_in_letter: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '总黄金数(授权书)'
    },
    total_gold_count_in_coupon: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '总黄金数(黄金券)'
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    address_status: {
        type: DataTypes.ENUM('NORMAL', 'PENDING', 'APPROVED', 'DENIED'),
        allowNull: false,
        defaultValue: 'NORMAL',
    },
    agreement_status: {
        type: DataTypes.ENUM('NORMAL', 'PENDING', 'APPROVED', 'DENIED'),
        allowNull: false,
        defaultValue: 'NORMAL',
    },
    rank_id: {
        type: DataTypes.BIGINT,
        references: {
            model: Rank,
            key: 'id'
        },
        defaultValue: 1
    },
    rank_point: {
        type: DataTypes.DECIMAL(20, 8),
        defaultValue: 0,
        comment: '经验值'
    },
    level_up_pay: {
        type: DataTypes.DECIMAL(20, 8),
        defaultValue: 0,
        comment: '缴纳 100'
    },
    impeach_type: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '1 => 降薪 | 2 => 停职 | 3 => 封禁'
    },
    win_per_day: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    can_get_red_envelop: {
        type: DataTypes.TINYINT,
        defaultValue: 1,
        comment: '0 => Can not get | 1 => Can get (automatically set to 0 when limit is reached)'
    },
    have_reward_6: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
        comment: '1 => Have received the Reward 6 (上合组织中国区授权书) from the red envelope rain event'
    },
    reward_6_from_where: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        comment: '0 => No Reward | 1 => Red Envelope | 2 => Gold Gift Package'
    },
    status: {
        type: DataTypes.TINYINT,
        defaultValue: 1,
        comment: '0 => Disabled | 1 => Enabled'
    },
    political_vetting_status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'DENIED'),
        defaultValue: 'PENDING',
        comment: '政审状态'
    },
    is_internal_account: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
        comment: '1 => Internal Account 内部员工'
    },
    profile_picture: {
        type: DataTypes.STRING,
        allowNull: true
    },
    isActive: {
        type: DataTypes.TINYINT,
        defaultValue: 0, // 0 => offlien | 1 => online
    },
    activedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    today_news_award_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: 'Maximum reward per day: 2'
    },
    startEmployed: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Start record at rank id 3'
    },
    login_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    contact_info: {
        type: DataTypes.TEXT('medium'),
        allowNull: true,
    },
    can_withdraw: {
        type: DataTypes.TINYINT,
        defaultValue: 1,
    },
    can_transfer: {
        type: DataTypes.TINYINT,
        defaultValue: 1,
    },
    withdraw_active_code: {
        type: DataTypes.STRING,
        allowNull: true,    
    },
    is_withdraw_active_code_used: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
    },
    is_group_letter_used: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
        comment: '是否合并使用授权书'
    },
    initial_buy_product_date: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: '首次购买时间'
    },
    total_assets: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '总资产'
    },
    distributed_assets: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '分发释放金额'
    },
    sco_verified_assets: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '上合组织银联体已清验资金'
    },
    approval_fund: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '审批资金'
    },
    actual_approval_fund: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '实际审批资金'
    },
    total_assets_earn: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '累计收益'
    },
    daily_product_earn: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '产品收益 (clear after calculate)'
    },
    priority_queue_number: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '优先排队'
    },
    sharing_amount: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '共享金'
    },
    google_2fa_secret: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    google_2fa_enabled: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
    },
    can_transfer_wallet: {
        type: DataTypes.TINYINT,
        defaultValue: 1,
        comment: '是否可以转账钱包'
    },
    is_account_security_fee_paid: {
        type: DataTypes.TINYINT,
        defaultValue: 0,
        comment: '账户安全核查费用是否已缴纳'
    }
}, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    paranoid: true,
    indexes: [
        {
            name: 'idx_relation',
            fields: ['relation'],
            using: 'BTREE',
        },
        {
            name: 'idx_actived_at',
            fields: ['activedAt'],
            using: 'BTREE',
        },
        {
            name: 'idx_created_at',
            fields: ['createdAt'],
            using: 'BTREE',
        },
        {
            name: 'idx_name',
            fields: ['name'],
            using: 'BTREE',
        },
    ]
})

User.prototype.getParent = async function () {
    if (!this.parent_id) return null;
    return await User.findByPk(this.parent_id);
};

User.prototype.getChildren = async function () {
    return await User.findAll({
        where: { parent_id: this.id }
    });
};

module.exports = User;