const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const ITService = sequelize.define('ITService', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  category: {
    type: DataTypes.ENUM('service', 'product', 'service-request', 'client-request'),
    defaultValue: 'service',
  },
  price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  features: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  image: { type: DataTypes.TEXT, defaultValue: '' },
  status: { type: DataTypes.ENUM('draft', 'published', 'archived'), defaultValue: 'draft' },
  clientName: { type: DataTypes.STRING, defaultValue: '' },
  clientEmail: { type: DataTypes.STRING, defaultValue: '' },
  requestStatus: {
    type: DataTypes.ENUM('new', 'in-progress', 'completed', 'cancelled'),
    defaultValue: 'new',
  },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), defaultValue: 'medium' },
  notes: { type: DataTypes.TEXT, defaultValue: '' },
  createdBy: { type: DataTypes.UUID },
}, { tableName: 'it_services', underscored: true });

module.exports = ITService;
