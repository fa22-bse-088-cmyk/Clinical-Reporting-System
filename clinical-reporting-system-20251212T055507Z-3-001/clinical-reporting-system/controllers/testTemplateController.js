const TestTemplate = require('../models/TestTemplate');

exports.create = async (req, res, next) => {
  try {
    const t = new TestTemplate(req.body);
    await t.save();
    res.status(201).json(t);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const items = await TestTemplate.find();
    res.json(items);
  } catch (err) { next(err); }
};
