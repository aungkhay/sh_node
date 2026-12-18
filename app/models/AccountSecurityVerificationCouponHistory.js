const { Model, DataTypes } = require('sequelize');
const sequelize = require('../connections/Mysql');
const User = require('./User');

class AccountSecurityVerificationCouponHistory extends Model {
    toJSON() {
        let attributes = Object.assign({}, this.get())
        if (attributes.price)
            attributes.price = Number(attributes.price);
        if (attributes.verify_balance)
            attributes.verify_balance = Number(attributes.verify_balance);
        return attributes
    }
}

AccountSecurityVerificationCouponHistory.init({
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
    price: {
        type: DataTypes.DECIMAL(20, 8),
        allowNull: false,
        defaultValue: 0,
        comment: '优惠券金额',
    },
    is_used: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: '是否已使用',
    }
}, {
    sequelize,
    modelName: 'AccountSecurityVerificationCouponHistory',
    tableName: 'account_security_verification_coupon_history',
    timestamps: true,
    indexes: [
        {
            name: 'idx_relation',
            fields: ['relation'],
            using: 'BTREE',
        },
        {
            name: 'idx_id_coupon_user_id',
            fields: ['id', 'user_id'],
            using: 'BTREE',
            unique: true
        }
    ]
})

module.exports = AccountSecurityVerificationCouponHistory