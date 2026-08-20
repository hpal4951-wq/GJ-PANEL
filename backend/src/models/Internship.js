const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const Internship = sequelize.define('Internship', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  skills: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  duration: { type: DataTypes.STRING, defaultValue: '' },
  stipend: { type: DataTypes.STRING, defaultValue: '' },
  location: { type: DataTypes.STRING, allowNull: false },
  mode: { type: DataTypes.ENUM('remote', 'onsite', 'hybrid'), defaultValue: 'remote' },
  deadline: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('draft', 'published', 'closed', 'expired'), defaultValue: 'draft' },
  applicationsCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  createdBy: { type: DataTypes.UUID },
}, { tableName: 'internships', underscored: true });

module.exports = Internship;
