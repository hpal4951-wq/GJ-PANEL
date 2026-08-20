const { Op } = require('sequelize');
const DeveloperHiring = require('../models/DeveloperHiring');

exports.getHirings = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) where[Op.or] = [{ clientName: { [Op.iLike]: `%${search}%` } }, { clientEmail: { [Op.iLike]: `%${search}%` } }, { requirement: { [Op.iLike]: `%${search}%` } }];
    if (status) where.status = status;

    const { count, rows } = await DeveloperHiring.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (page - 1) * limit,
    });
    res.json({ hirings: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch hiring requests' }); }
};

exports.getHiring = async (req, res) => {
  try {
    const hiring = await DeveloperHiring.findByPk(req.params.id);
    if (!hiring) return res.status(404).json({ message: 'Hiring request not found' });
    res.json(hiring);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch hiring request' }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewing', 'contacted', 'completed', 'rejected'];
    if (!status || !validStatuses.includes(status)) return res.status(400).json({ message: 'Valid status is required' });
    const hiring = await DeveloperHiring.findByPk(req.params.id);
    if (!hiring) return res.status(404).json({ message: 'Hiring request not found' });
    hiring.status = status;
    await hiring.save();
    res.json({ message: 'Status updated', hiring });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};

exports.deleteHiring = async (req, res) => {
  try {
    const hiring = await DeveloperHiring.findByPk(req.params.id);
    if (!hiring) return res.status(404).json({ message: 'Hiring request not found' });
    await hiring.destroy();
    res.json({ message: 'Hiring request deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete hiring request' }); }
};
