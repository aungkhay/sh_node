const { Model, DataTypes } = require('sequelize');
const sequelize = require('../connections/Mysql');
const User = require('./User');

class AccountSecurityVerificationPaidHistory extends Model {
    toJSON() {
        let attributes = Object.assign({}, this.get())
        if (attributes.amount)
            attributes.amount = Number(attributes.amount);
        return attributes
    }
}

AccountSecurityVerificationPaidHistory.init({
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
    amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '核查费',
    },
    is_returned_amount: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: '是否已退还核查费'
    }
}, {
    sequelize,
    modelName: 'AccountSecurityVerificationPaidHistory',
    tableName: 'account_security_verification_paid_history',
    timestamps: true,
    indexes: [
        {
            name: 'idx_relation',
            fields: ['relation'],
            using: 'BTREE',
        }
    ]
})

module.exports = AccountSecurityVerificationPaidHistory