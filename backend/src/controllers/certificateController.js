const Certificate = require('../models/Certificate');

exports.getCertificates = async (req, res) => {
  try {
    const { search, status, courseOrQuiz, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { recipientName: { $regex: search, $options: 'i' } },
        { certificateId: { $regex: search, $options: 'i' } },
        { courseName: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (courseOrQuiz) query.courseOrQuiz = courseOrQuiz;

    const total = await Certificate.countDocuments(query);
    const certificates = await Certificate.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ certificates, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch certificates' }); }
};

exports.getCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id).populate('userId', 'firstName lastName email');
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json(cert);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch certificate' }); }
};

exports.verifyCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.certificateId });
    if (!cert) return res.status(404).json({ message: 'Certificate not found', verified: false });
    res.json({
      verified: cert.status === 'active',
      certificate: cert,
    });
  } catch (error) { res.status(500).json({ message: 'Failed to verify certificate' }); }
};

exports.revokeCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id);
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    cert.status = 'revoked';
    cert.revocationReason = req.body.reason || 'Revoked by admin';
    await cert.save();
    res.json({ message: 'Certificate revoked', certificate: cert });
  } catch (error) { res.status(500).json({ message: 'Failed to revoke certificate' }); }
};

exports.deleteCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findByIdAndDelete(req.params.id);
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json({ message: 'Certificate deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete certificate' }); }
};
