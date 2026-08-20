const Course = require('../models/Course');

exports.getCourses = async (req, res) => {
  try {
    const { search, category, isPublished, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { category: { $regex: search, $options: 'i' } }];
    if (category) query.category = category;
    if (isPublished !== undefined) query.isPublished = isPublished === 'true';

    const total = await Course.countDocuments(query);
    const courses = await Course.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ courses, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch courses' }); }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch course' }); }
};

exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, price, isFree, instructor, difficulty, tags } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required' });
    }
    const course = await Course.create({ title, description, category, price, isFree, instructor, difficulty, tags });
    res.status(201).json({ message: 'Course created', course });
  } catch (error) { res.status(500).json({ message: 'Failed to create course' }); }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    Object.assign(course, req.body);
    await course.save();
    res.json({ message: 'Course updated', course });
  } catch (error) { res.status(500).json({ message: 'Failed to update course' }); }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete course' }); }
};

exports.togglePublish = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    course.isPublished = !course.isPublished;
    await course.save();
    res.json({ message: `Course ${course.isPublished ? 'published' : 'unpublished'}`, course });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};
