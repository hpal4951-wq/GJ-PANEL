const AIInterview = require('../models/AIInterview');

exports.getInterviews = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { category: { $regex: search, $options: 'i' } }];
    if (status) query.status = status;

    const total = await AIInterview.countDocuments(query);
    const interviews = await AIInterview.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ interviews, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch interviews' }); }
};

exports.getInterview = async (req, res) => {
  try {
    const interview = await AIInterview.findById(req.params.id).populate('userId', 'firstName lastName email');
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    res.json(interview);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch interview' }); }
};

exports.updateInterview = async (req, res) => {
  try {
    const interview = await AIInterview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    Object.assign(interview, req.body);
    await interview.save();
    res.json({ message: 'Interview updated', interview });
  } catch (error) { res.status(500).json({ message: 'Failed to update interview' }); }
};

exports.deleteInterview = async (req, res) => {
  try {
    const interview = await AIInterview.findByIdAndDelete(req.params.id);
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    res.json({ message: 'Interview deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete interview' }); }
};
