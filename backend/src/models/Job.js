const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const Job = sequelize.define('Job', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  location: { type: DataTypes.STRING, allowNull: false },
  jobType: { type: DataTypes.ENUM('full-time', 'part-time', 'contract', 'freelance', 'remote'), defaultValue: 'full-time' },
  experience: { type: DataTypes.STRING, defaultValue: '' },
  skills: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  salary: { type: DataTypes.STRING, defaultValue: '' },
  salaryMin: { type: DataTypes.INTEGER, defaultValue: 0 },
  salaryMax: { type: DataTypes.INTEGER, defaultValue: 0 },
  deadline: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('draft', 'published', 'closed', 'expired'), defaultValue: 'draft' },
  applicationsCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  createdBy: { type: DataTypes.UUID },
}, { tableName: 'jobs', underscored: true });

module.exports = Job;
