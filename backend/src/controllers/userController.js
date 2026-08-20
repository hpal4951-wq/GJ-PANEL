const User = require('../models/User');
const Activity = require('../models/Activity');

exports.getUsers = async (req, res) => {
  try {
    const { search, role, isActive, isBlocked, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, phone, skills } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      firstName, lastName, email, password,
      role: role || 'student', phone: phone || '',
      skills: skills || [],
    });

    await Activity.create({
      userId: req.user._id,
      action: 'Created user',
      category: 'user',
      details: `Created user ${user.email}`,
      metadata: { targetUserId: user._id },
    });

    res.status(201).json({ message: 'User created', user });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Failed to create user' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const allowedFields = ['firstName', 'lastName', 'email', 'phone', 'role', 'bio', 'skills', 'avatar'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    await Activity.create({
      userId: req.user._id,
      action: 'Updated user',
      category: 'user',
      details: `Updated user ${user.email}`,
      metadata: { targetUserId: user._id },
    });

    res.json({ message: 'User updated', user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    await User.findByIdAndDelete(req.params.id);

    await Activity.create({
      userId: req.user._id,
      action: 'Deleted user',
      category: 'user',
      details: `Deleted user ${user.email}`,
      metadata: { targetUserId: user._id },
    });

    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isActive = !user.isActive;
    await user.save();

    await Activity.create({
      userId: req.user._id,
      action: user.isActive ? 'Activated user' : 'Deactivated user',
      category: 'user',
      details: `${user.isActive ? 'Activated' : 'Deactivated'} user ${user.email}`,
      metadata: { targetUserId: user._id },
    });

    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status' });
  }
};

exports.toggleBlocked = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isBlocked = !user.isBlocked;
    await user.save();

    await Activity.create({
      userId: req.user._id,
      action: user.isBlocked ? 'Blocked user' : 'Unblocked user',
      category: 'user',
      details: `${user.isBlocked ? 'Blocked' : 'Unblocked'} user ${user.email}`,
      metadata: { targetUserId: user._id },
    });

    res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update block status' });
  }
};

exports.changeRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['admin', 'student', 'intern', 'developer', 'client'].includes(role)) {
      return res.status(400).json({ message: 'Valid role is required' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const oldRole = user.role;
    user.role = role;
    await user.save();

    await Activity.create({
      userId: req.user._id,
      action: 'Changed user role',
      category: 'user',
      details: `Changed ${user.email} role from ${oldRole} to ${role}`,
      metadata: { targetUserId: user._id, oldRole, newRole: role },
    });

    res.json({ message: 'Role updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to change role' });
  }
};
