const { Op } = require('sequelize');
const Payment = require('../models/Payment');

exports.getPayments = async (req, res) => {
  try {
    const { search, status, paymentMethod, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { transactionId: { [Op.iLike]: `%${search}%` } },
        { userName: { [Op.iLike]: `%${search}%` } },
        { userEmail: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;

    const { count, rows } = await Payment.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (page - 1) * limit,
    });
    res.json({ payments: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch payments' }); }
};

exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json(payment);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch payment' }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['success', 'pending', 'failed', 'refunded'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    payment.status = status;
    if (status === 'refunded') payment.refundReason = req.body.reason || '';
    await payment.save();
    res.json({ message: 'Status updated', payment });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};

exports.getPaymentAnalytics = async (req, res) => {
  try {
    const totalRevenue = await Payment.sum('amount', { where: { status: 'success' } }).catch(() => 0);
    const totalPending = await Payment.sum('amount', { where: { status: 'pending' } }).catch(() => 0);
    const totalRefunded = await Payment.sum('amount', { where: { status: 'refunded' } }).catch(() => 0);
    const totalTransactions = await Payment.count().catch(() => 0);
    const successCount = await Payment.count({ where: { status: 'success' } }).catch(() => 0);
    const pendingCount = await Payment.count({ where: { status: 'pending' } }).catch(() => 0);
    const failedCount = await Payment.count({ where: { status: 'failed' } }).catch(() => 0);
    const refundedCount = await Payment.count({ where: { status: 'refunded' } }).catch(() => 0);

    res.json({
      totalRevenue: totalRevenue || 0,
      totalPending: totalPending || 0,
      totalRefunded: totalRefunded || 0,
      totalTransactions: totalTransactions || 0,
      successCount: successCount || 0,
      pendingCount: pendingCount || 0,
      failedCount: failedCount || 0,
      refundedCount: refundedCount || 0,
    });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch payment analytics' }); }
};

exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    await payment.destroy();
    res.json({ message: 'Payment deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete payment' }); }
};
