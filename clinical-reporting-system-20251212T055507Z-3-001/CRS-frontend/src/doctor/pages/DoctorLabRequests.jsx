import React, { useState, useEffect } from 'react';
import { fetchPatients, createLabRequest, getLabRequests, fetchDoctors, fetchDoctorAppointments } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

import '../../doctor/styles/DoctorLabRequests.css';

const DoctorLabRequests = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [requests, setRequests] = useState([]);
    const [formData, setFormData] = useState({
        patientId: '',
        testName: '',
        priority: 'routine'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Get doctor profile first
            const doctors = await fetchDoctors();
            const myProfile = doctors.find(d => {
                if (!d.userId) return false;
                const userIdToMatch = d.userId._id || d.userId;
                const currentUserId = user._id || user.id;
                return userIdToMatch === currentUserId || userIdToMatch?.toString() === currentUserId?.toString();
            });

            if (!myProfile) {
                setPatients([]);
                setRequests([]);
                setLoading(false);
                return;
            }

            // Fetch appointments, patients, and requests
            const [appointments, allPatients, rData] = await Promise.all([
                fetchDoctorAppointments(myProfile._id),
                fetchPatients(),
                getLabRequests()
            ]);

            // Get unique patient IDs from appointments
            const myPatientIds = new Set((appointments || []).map(appt => appt.patientId));

            // Filter to show only patients with appointments and valid userId
            const myPatients = (allPatients || []).filter(p =>
                myPatientIds.has(p._id) && p.userId !== null && p.userId !== undefined
            );

            setPatients(myPatients);
            setRequests(rData || []);
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return;

        try {
            const docRes = await fetchDoctors();
            const myProfile = docRes.find(d => d.userId?._id === user.id || d.userId?._id === user._id || d.userId === user.id);

            if (!myProfile) {
                alert("Could not find your Doctor Profile. Please contact admin.");
                return;
            }

            const payload = {
                ...formData,
                doctorId: myProfile._id
            };

            await createLabRequest(payload);
            setFormData({ patientId: '', testName: '', priority: 'routine' });
            loadData();
            alert('Lab Request Sent Successfully');
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Failed to send request';
            alert(errorMsg);
        }
    };

    // FILTER LOGIC: Remove requests where patient data is missing (deleted users)
    const validRequests = requests.filter(req => req.patientId && req.patientId.userId);

    const getInitials = (name) => name ? name.charAt(0).toUpperCase() : '?';

    return (
        <div className="lab-request-page">
            <div className="lab-page-header">
                <h1 className="lab-page-title">Order Lab Test</h1>
                <p className="lab-page-subtitle">Create new test requests and track status.</p>
            </div>

            <div className="lab-grid">
                {/* Left Side: New Request Form */}
                <div className="lab-card">
                    <h2 className="card-title">
                        <div className="icon-wrapper">➕</div>
                        New Request
                    </h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Select Patient</label>
                            <select
                                className="form-select"
                                value={formData.patientId}
                                onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                                required
                            >
                                <option value="">Choose a patient...</option>
                                {patients.filter(p => p.userId).map(p => (
                                    <option key={p._id} value={p._id}>{p.userId.name} ({p.bloodGroup || 'N/A'})</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Test Name</label>
                            <input
                                className="form-input"
                                value={formData.testName}
                                onChange={e => setFormData({ ...formData, testName: e.target.value })}
                                placeholder="e.g. CBC, Lipid Profile, X-Ray"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Priority Level</label>
                            <select
                                className="form-select"
                                value={formData.priority}
                                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                            >
                                <option value="routine">Routine</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>

                        <button type="submit" className="btn-submit">
                            Send Request 🚀
                        </button>
                    </form>
                </div>

                {/* Right Side: Recent Requests Table */}
                <div className="lab-card">
                    <h2 className="card-title">
                        <div className="icon-wrapper">📋</div>
                        Recent Requests
                    </h2>
                    {loading ? <p className="text-gray-500">Loading requests...</p> : (
                        <div className="table-container">
                            {validRequests.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No active requests found.</p>
                            ) : (
                                <table className="requests-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Patient</th>
                                            <th>Test Details</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {validRequests.map(req => (
                                            <tr key={req._id}>
                                                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                                                <td>
                                                    <div className="user-cell">
                                                        <div className="user-avatar-small">
                                                            {getInitials(req.patientId?.userId?.name)}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold">{req.patientId?.userId?.name}</div>
                                                            <div className="text-xs text-gray-500">ID: {req.patientId?._id.slice(-4)}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="font-medium">{req.testName}</div>
                                                    {req.priority === 'urgent' && (
                                                        <span className="priority-tag priority-urgent">Urgent</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <span className={`status-badge status-${req.status}`}>
                                                        {req.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorLabRequests;
