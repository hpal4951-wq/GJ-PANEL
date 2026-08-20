const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  transactionId: { type: DataTypes.STRING, allowNull: false, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  userName: { type: DataTypes.STRING, allowNull: false },
  userEmail: { type: DataTypes.STRING, defaultValue: '' },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  currency: { type: DataTypes.STRING, defaultValue: 'USD' },
  paymentMethod: { type: DataTypes.STRING, defaultValue: '' },
  status: {
    type: DataTypes.ENUM('success', 'pending', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  description: { type: DataTypes.TEXT, defaultValue: '' },
  courseId: { type: DataTypes.UUID, allowNull: true },
  courseName: { type: DataTypes.STRING, defaultValue: '' },
  refundReason: { type: DataTypes.TEXT, defaultValue: '' },
}, { tableName: 'payments', underscored: true });

module.exports = Payment;
