const { Op } = require('sequelize');
const ITService = require('../models/ITService');

exports.getServices = async (req, res) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) where[Op.or] = [{ title: { [Op.iLike]: `%${search}%` } }, { description: { [Op.iLike]: `%${search}%` } }];
    if (category) where.category = category;
    if (status) where.status = status;

    const { count, rows } = await ITService.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (page - 1) * limit,
    });
    res.json({ services: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch services' }); }
};

exports.getService = async (req, res) => {
  try {
    const service = await ITService.findByPk(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch service' }); }
};

exports.createService = async (req, res) => {
  try {
    const { title, description, category, price, features } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description are required' });
    const service = await ITService.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ message: 'Service created', service });
  } catch (error) { res.status(500).json({ message: 'Failed to create service' }); }
};

exports.updateService = async (req, res) => {
  try {
    const service = await ITService.findByPk(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await service.update(req.body);
    res.json({ message: 'Service updated', service });
  } catch (error) { res.status(500).json({ message: 'Failed to update service' }); }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await ITService.findByPk(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await service.destroy();
    res.json({ message: 'Service deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete service' }); }
};

exports.togglePublish = async (req, res) => {
  try {
    const service = await ITService.findByPk(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    service.status = service.status === 'published' ? 'draft' : 'published';
    await service.save();
    res.json({ message: `Service ${service.status}`, service });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};
