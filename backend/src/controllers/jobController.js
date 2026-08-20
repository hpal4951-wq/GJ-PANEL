const { Op } = require('sequelize');
const Job = require('../models/Job');
const Activity = require('../models/Activity');

exports.getJobs = async (req, res) => {
  try {
    const { search, status, jobType, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { company: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (status) where.status = status;
    if (jobType) where.jobType = jobType;

    const { count, rows } = await Job.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
    });

    res.json({
      jobs: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Failed to fetch jobs' });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch job' });
  }
};

exports.createJob = async (req, res) => {
  try {
    const { title, company, description, location, jobType, experience, skills, salary, salaryMin, salaryMax, deadline } = req.body;
    if (!title || !company || !description || !location) {
      return res.status(400).json({ message: 'Title, company, description, and location are required' });
    }
    const job = await Job.create({
      title, company, description, location, jobType,
      experience, skills: skills || [], salary,
      salaryMin, salaryMax, deadline,
      createdBy: req.user._id,
    });
    res.status(201).json({ message: 'Job created', job });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Failed to create job' });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    await job.update(req.body);
    res.json({ message: 'Job updated', job });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update job' });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    await job.destroy();
    res.json({ message: 'Job deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete job' });
  }
};

exports.togglePublish = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    job.status = job.status === 'published' ? 'draft' : 'published';
    await job.save();
    res.json({ message: `Job ${job.status === 'published' ? 'published' : 'unpublished'}`, job });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update job status' });
  }
};
