const User = require('../models/User');


module.exports = async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL || 'admin@crs.com';
    const password = process.env.ADMIN_PASSWORD || 'password';

    let admin = await User.findOne({ email });

    if (!admin) {
      // Create new admin
      admin = new User({
        name: 'Admin',
        email,
        password, // Plain text, will be hashed by pre-save hook
        role: 'admin',
        contact: { phone: '', address: '' }
      });
      console.log('Creating admin user...');
    } else {
      // Update existing admin to ensure password is correct
      admin.password = password;
      console.log('Updating admin user...');
    }

    await admin.save();
    console.log('Admin seeded successfully:', email);
  } catch (err) {
    console.error('seedAdmin error', err);
  }
};
