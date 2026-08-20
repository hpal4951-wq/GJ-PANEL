const { Op } = require('sequelize');
const Application = require('../models/Application');

exports.getApplications = async (req, res) => {
  try {
    const { search, status, type, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { applicantName: { [Op.iLike]: `%${search}%` } },
        { applicantEmail: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (status) where.status = status;
    if (type) where.type = type;

    const { count, rows } = await Application.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (page - 1) * limit,
    });
    res.json({ applications: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch applications' }); }
};

exports.getApplication = async (req, res) => {
  try {
    const app = await Application.findByPk(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch application' }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'shortlisted', 'interview', 'selected', 'rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }
    const app = await Application.findByPk(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    app.status = status;
    await app.save();
    res.json({ message: 'Status updated', application: app });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};

exports.deleteApplication = async (req, res) => {
  try {
    const app = await Application.findByPk(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    await app.destroy();
    res.json({ message: 'Application deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete application' }); }
};
