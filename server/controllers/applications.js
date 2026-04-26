const mongoose = require('mongoose');
const Application = require('../models/Application.js');

const FREE_TIER_LIMIT = 20;

/** Returns all applications owned by the current user, newest first. */
const getApplications = async (req, res) => {
  const apps = await Application.find({ owner: req.session.account._id })
    .sort({ updatedAt: -1 })
    .lean()
    .exec();
  return res.json({ applications: apps });
};

/**
 * Creates a new application for the current user.
 * Free-tier users are capped at FREE_TIER_LIMIT total applications.
 */
const addApplication = async (req, res) => {
  const { company, role, status, dateApplied, location, salaryRange, jobUrl, notes } = req.body;
  if (!company || !role) {
    return res.status(400).json({ error: 'Company and role are required.' });
  }

  if (!req.session.account.premium) {
    const count = await Application.countDocuments({ owner: req.session.account._id }).exec();
    if (count >= FREE_TIER_LIMIT) {
      return res.status(403).json({
        error: `Free accounts are limited to ${FREE_TIER_LIMIT} applications. Upgrade to Premium for unlimited tracking.`,
        premiumRequired: true,
      });
    }
  }

  const app = await Application.create({
    owner: req.session.account._id,
    company,
    role,
    status: status || 'applied',
    dateApplied: dateApplied || undefined,
    location: location || '',
    salaryRange: salaryRange || '',
    jobUrl: jobUrl || '',
    notes: notes || '',
  });

  return res.status(201).json({ application: app });
};

/**
 * Updates an existing application. The owner check in the query
 * ensures users can only modify their own data.
 */
const updateApplication = async (req, res) => {
  const { id, company, role, status, dateApplied, location, salaryRange, jobUrl, notes } = req.body;
  if (!id) return res.status(400).json({ error: 'Application ID is required.' });

  const app = await Application.findOneAndUpdate(
    { _id: id, owner: req.session.account._id },
    { company, role, status, dateApplied, location, salaryRange, jobUrl, notes },
    { new: true, runValidators: true },
  ).exec();

  if (!app) return res.status(404).json({ error: 'Application not found.' });
  return res.json({ application: app });
};

/**
 * Deletes an application. The owner check prevents cross-user deletion.
 */
const deleteApplication = async (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'Application ID is required.' });

  const result = await Application.findOneAndDelete({
    _id: id,
    owner: req.session.account._id,
  }).exec();

  if (!result) return res.status(404).json({ error: 'Application not found.' });
  return res.json({ message: 'Application deleted.' });
};

/**
 * Returns application stats for the current user.
 * Monthly breakdown is premium-only.
 */
const getStats = async (req, res) => {
  const ownerId = new mongoose.Types.ObjectId(req.session.account._id);

  const [statusCounts, total] = await Promise.all([
    Application.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({ owner: req.session.account._id }).exec(),
  ]);

  let monthlyData = null;
  if (req.session.account.premium) {
    monthlyData = await Application.aggregate([
      { $match: { owner: ownerId } },
      {
        $group: {
          _id: { year: { $year: '$dateApplied' }, month: { $month: '$dateApplied' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  return res.json({ statusCounts, total, monthlyData });
};

module.exports = { getApplications, addApplication, updateApplication, deleteApplication, getStats };
