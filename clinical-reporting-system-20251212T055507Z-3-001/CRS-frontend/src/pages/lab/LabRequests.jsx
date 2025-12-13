import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';
import './LabRequests.css';

const LabRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const res = await api.get('/test-requests');
            console.log('Test requests response:', res.data);
            if (res.data && res.data.length > 0) {
                console.log('First request structure:', res.data[0]);
                console.log('Doctor data:', res.data[0].doctorId);
            }
            setRequests(res.data || []);
        } catch (error) {
            console.error("Failed to load requests", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lab-requests-page">

            {/* Header */}
            <div className="page-header">
                <h1 className="page-title">Lab Test Requests</h1>
                <p className="page-subtitle">Review and process pending test requests from doctors</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-container">
                <div className="info-card blue">
                    <div>
                        <p className="card-label">Total Requests</p>
                        <p className="card-value">{requests.length}</p>
                    </div>
                    <div className="card-icon">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                </div>

                <div className="info-card green">
                    <div>
                        <p className="card-label">Routine</p>
                        <p className="card-value">{requests.filter(r => r.priority === 'routine').length}</p>
                    </div>
                    <div className="card-icon">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>

                <div className="info-card red">
                    <div>
                        <p className="card-label">Urgent</p>
                        <p className="card-value">{requests.filter(r => r.priority === 'urgent').length}</p>
                    </div>
                    <div className="card-icon">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Requests Table */}
            <div className="table-wrapper">
                {loading ? (
                    <div className="state-container">
                        <div className="spinner"></div>
                        <p>Loading requests...</p>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="state-container">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-lg font-medium text-gray-600">No pending requests</p>
                        <p className="text-sm text-gray-400">New test requests will appear here</p>
                    </div>
                ) : (
                    <table className="requests-table">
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
                            {requests.map((req, index) => (
                                <tr key={req._id}>
                                    <td>
                                        <div className="date-primary">
                                            {new Date(req.requestDate || req.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="date-secondary">
                                            {new Date(req.requestDate || req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="user-cell">
                                            <div className="avatar purple">
                                                {(req.patientId?.userId?.name || 'U')[0].toUpperCase()}
                                            </div>
                                            <div className="user-name">{req.patientId?.userId?.name || 'Unknown'}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="test-name">{req.testName}</div>
                                    </td>
                                    <td>
                                        <div className="user-cell">
                                            <div className="avatar blue">
                                                {(req.doctorId?.userId?.name || 'D')[0].toUpperCase()}
                                            </div>
                                            <div className="user-name">{req.doctorId?.userId?.name || 'Unknown'}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`priority-badge ${req.priority || 'routine'}`}>
                                            {req.priority === 'urgent' && (
                                                <svg className="priority-icon" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                            {req.priority || 'routine'}
                                        </span>
                                    </td>
                                    <td>
                                        {req.status === 'done' ? (
                                            <span className="status-badge completed">
                                                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                                Completed
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => navigate(`/lab/create-report/${req.testName}?requestId=${req._id}&patientId=${req.patientId?._id}&doctorId=${req.doctorId?._id}`)}
                                                className="btn-create-report"
                                            >
                                                <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                Create Report
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default LabRequests;
