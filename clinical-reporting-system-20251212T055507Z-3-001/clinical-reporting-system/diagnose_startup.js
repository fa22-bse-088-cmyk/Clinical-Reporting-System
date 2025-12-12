try {
    console.log('Checking imports...');

    console.log('1. Checking systemController...');
    require('./controllers/systemController');
    console.log('✅ systemController OK');

    console.log('2. Checking systemRoutes...');
    require('./routes/systemRoutes');
    console.log('✅ systemRoutes OK');

    console.log('3. Checking server.js dependencies...');
    require('./routes/authRoutes');
    require('./routes/userRoutes');
    // ... check others if needed

    console.log('✅ All checks passed. The code files are valid node modules.');
} catch (err) {
    console.error('❌ Startup Check Failed:', err);
}
