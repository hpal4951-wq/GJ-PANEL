const { Op } = require('sequelize');
const Internship = require('../models/Internship');

exports.getInternships = async (req, res) => {
  try {
    const { search, status, mode, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { company: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (status) where.status = status;
    if (mode) where.mode = mode;

    const { count, rows } = await Internship.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (page - 1) * limit,
    });
    res.json({ internships: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch internships' }); }
};

exports.getInternship = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    res.json(internship);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch internship' }); }
};

exports.createInternship = async (req, res) => {
  try {
    const { title, company, description, skills, duration, stipend, location, mode, deadline } = req.body;
    if (!title || !company || !description || !location) {
      return res.status(400).json({ message: 'Title, company, description, and location are required' });
    }
    const internship = await Internship.create({
      title, company, description, skills: skills || [], duration,
      stipend, location, mode, deadline, createdBy: req.user._id,
    });
    res.status(201).json({ message: 'Internship created', internship });
  } catch (error) { res.status(500).json({ message: 'Failed to create internship' }); }
};

exports.updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    await internship.update(req.body);
    res.json({ message: 'Internship updated', internship });
  } catch (error) { res.status(500).json({ message: 'Failed to update internship' }); }
};

exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    await internship.destroy();
    res.json({ message: 'Internship deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete internship' }); }
};

exports.togglePublish = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    internship.status = internship.status === 'published' ? 'draft' : 'published';
    await internship.save();
    res.json({ message: `Internship ${internship.status}`, internship });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};
