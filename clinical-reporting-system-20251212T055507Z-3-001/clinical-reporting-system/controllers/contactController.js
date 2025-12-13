const Contact = require('../models/Contact');

// Submit contact form
exports.submitContact = async (req, res, next) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const newContact = new Contact({
            name,
            email,
            subject,
            message
        });

        await newContact.save();

        res.status(201).json({ message: 'Message sent successfully', contact: newContact });
    } catch (err) {
        next(err);
    }
};
