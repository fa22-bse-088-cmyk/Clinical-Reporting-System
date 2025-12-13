import React, { useState, useEffect } from 'react';
import { listTestRequests, listLabTests, createLabTest } from '../../services/labApi';
import { useNavigate } from 'react-router-dom';
import './LabDashboard.css';

const LabDashboard = () => {
    const navigate = useNavigate();
    const [pendingRequests, setPendingRequests] = useState([]);
    const [myTests, setMyTests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [reqs, tests] = await Promise.all([
                listTestRequests(),
                listLabTests({ status: 'pending,in-progress' }) // Fetch active tests
            ]);
            // Filter requests to only show pending ones (not yet converted to lab tests)
            setPendingRequests(reqs.filter(r => r.status === 'pending') || []);
            setMyTests(tests || []);
        } catch (error) {
            console.error("Failed to load lab data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (request) => {
        try {
            // Create a LabTest from the request
            const newTest = await createLabTest({
                testRequestId: request._id,
                status: 'in-progress'
            });
            alert('Request Accepted. You can now process this test.');
            loadData(); // Refresh to move it from requests to myTests
        } catch (error) {
            console.error("Failed to accept request", error);
            alert("Failed to accept request");
        }
    };

    const handleProcess = (testId) => {
        navigate(`/lab/process/${testId}`);
    };



    return (
        <div className="lab-dashboard">
            <h1 className="dashboard-title">Lab Dashboard</h1>

            <div className="stats-grid">
                <div className="stat-card blue">
                    <h3 className="stat-title">New Requests</h3>
                    <p className="stat-value">{pendingRequests.length}</p>
                </div>
                <div className="stat-card yellow">
                    <h3 className="stat-title">In Progress</h3>
                    <p className="stat-value">{myTests.filter(t => t.status === 'in-progress').length}</p>
                </div>
            </div>

            {/* Pending Requests Section */}
            <div className="dashboard-section">
                <div className="section-header">
                    <h2 className="section-title">Incoming Test Requests</h2>
                </div>

                {loading ? <p className="empty-text">Loading...</p> : (
                    <div className="table-container">
                        {pendingRequests.length === 0 ? <p className="empty-text">No pending requests.</p> : (
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Patient</th>
                                        <th>Test</th>
                                        <th>Doctor</th>
                                        <th>Priority</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingRequests.map(req => (
                                        <tr key={req._id}>
                                            <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                                            <td><span className="font-medium text-gray-900">{req.patientId?.userId?.name || 'Unknown'}</span></td>
                                            <td>{req.testName}</td>
                                            <td>{req.doctorId?.userId?.name || 'Unknown'}</td>
                                            <td>
                                                <span className={`badge ${req.priority || 'routine'}`}>
                                                    {req.priority || 'routine'}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => handleAccept(req)}
                                                    className="btn-primary"
                                                >
                                                    Accept
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>

            {/* My Active Tests Section */}
            <div className="dashboard-section">
                <div className="section-header">
                    <h2 className="section-title">My Active Tests</h2>
                </div>

                <div className="table-container">
                    {myTests.length === 0 ? <p className="empty-text">No active tests in progress.</p> : (
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Started</th>
                                    <th>Patient</th>
                                    <th>Test</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myTests.map(test => (
                                    <tr key={test._id}>
                                        <td>{new Date(test.createdAt).toLocaleDateString()}</td>
                                        <td><span className="font-medium text-gray-900">{test.patientId?.name || 'Unknown'}</span></td>
                                        <td>{test.testName}</td>
                                        <td>
                                            <span className={`badge ${test.status}`}>
                                                {test.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleProcess(test._id)}
                                                className="btn-success"
                                            >
                                                Process Results
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LabDashboard;
