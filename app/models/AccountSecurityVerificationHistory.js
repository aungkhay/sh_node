const { Model, DataTypes } = require('sequelize');
const sequelize = require('../connections/Mysql');
const User = require('./User');

class AccountSecurityVerificationHistory extends Model {
    toJSON() {
        let attributes = Object.assign({}, this.get())
        if (attributes.price)
            attributes.price = Number(attributes.price);
        if (attributes.verify_balance)
            attributes.verify_balance = Number(attributes.verify_balance);
        return attributes
    }
}

AccountSecurityVerificationHistory.init({
    id: {
        type: DataTypes.BIGINT,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
    },
    relation: {
        type: DataTypes.STRING(333),
        allowNull: true
    },  
    user_id: {
        type: DataTypes.BIGINT,
        references: {
            model: User,
            key: 'id'
        },
        defaultValue: 0
    },
    verify_balance: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '核查可提余额',
    },
    verify_status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '0-未核查, 1-已核查, 2-核查失败',
    },
    kyc_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: 'KYC姓名',
    },
    kyc_number: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: 'KYC证件号',
    },
    kyc_phone: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: 'KYC手机号',
    },
    platform_account: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: '平台账号',
    },
    platform_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: '平台名称',
    },
    bank_user_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: '银行账户名',
    },
    bank_account_number: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: '银行账户号',
    },
    bank_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: '开户行',
    },
    user_can_edit: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: '用户是否可以编辑',
    }
}, {
    sequelize,
    modelName: 'AccountSecurityVerificationHistory',
    tableName: 'account_security_verification_history',
    timestamps: true,
    indexes: [
        {
            name: 'idx_relation',
            fields: ['relation'],
            using: 'BTREE',
        },
        {
            name: 'idx_verify_status',
            fields: ['verify_status'],
            using: 'BTREE'
        },
        {
            name: 'idx_id_user_id',
            fields: ['id', 'user_id'],
            using: 'BTREE',
            unique: true
        }
    ]
})

module.exports = AccountSecurityVerificationHistory