const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const DeveloperHiring = sequelize.define('DeveloperHiring', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  clientName: { type: DataTypes.STRING, allowNull: false },
  clientEmail: { type: DataTypes.STRING, allowNull: false },
  requirement: { type: DataTypes.TEXT, allowNull: false },
  skills: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  budget: { type: DataTypes.STRING, defaultValue: '' },
  budgetMin: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  budgetMax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  duration: { type: DataTypes.STRING, defaultValue: '' },
  projectDescription: { type: DataTypes.TEXT, defaultValue: '' },
  status: {
    type: DataTypes.ENUM('pending', 'reviewing', 'contacted', 'completed', 'rejected'),
    defaultValue: 'pending',
  },
  notes: { type: DataTypes.TEXT, defaultValue: '' },
  assignedDeveloperId: { type: DataTypes.UUID, allowNull: true },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), defaultValue: 'medium' },
}, { tableName: 'developer_hiring', underscored: true });

module.exports = DeveloperHiring;
