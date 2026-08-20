const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/postgresql');

const Application = sequelize.define('Application', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  type: { type: DataTypes.ENUM('job', 'internship'), allowNull: false },
  jobId: { type: DataTypes.UUID, allowNull: true },
  internshipId: { type: DataTypes.UUID, allowNull: true },
  applicantName: { type: DataTypes.STRING, allowNull: false },
  applicantEmail: { type: DataTypes.STRING, allowNull: false },
  resume: { type: DataTypes.TEXT, defaultValue: '' },
  coverLetter: { type: DataTypes.TEXT, defaultValue: '' },
  skills: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  status: {
    type: DataTypes.ENUM('pending', 'shortlisted', 'interview', 'selected', 'rejected'),
    defaultValue: 'pending',
  },
  notes: { type: DataTypes.TEXT, defaultValue: '' },
}, { tableName: 'applications', underscored: true });

module.exports = Application;
