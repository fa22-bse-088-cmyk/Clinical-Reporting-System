const axios = require('axios');

async function testCreateUser() {
    try {
        console.log('Testing User Creation...');
        const payload = {
            name: 'Test User',
            email: 'testuser_' + Date.now() + '@crs.com',
            password: 'password123',
            role: 'doctor'
        };

        // Attempt to create user without auth token first (should fail 401)
        console.log('1. Sending request without token (expect 401)...');
        try {
            await axios.post('http://localhost:3000/api/users', payload);
        } catch (err) {
            console.log('Result:', err.response ? err.response.status : err.message);
        }

        // We need an admin token to test successfully. 
        // This script runs on the backend server machine, so it can't easily get a token unless we login first.

        console.log('2. Logging in as Admin...');
        const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
            email: 'admin@crs.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        console.log('Login successful, token obtained.');

        console.log('3. Sending request WITH token...');
        const res = await axios.post('http://localhost:3000/api/users', payload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ User created successfully:', res.data);

    } catch (err) {
        console.error('❌ Test Failed:', err.response ? err.response.data : err.message);
    }
}

testCreateUser();
