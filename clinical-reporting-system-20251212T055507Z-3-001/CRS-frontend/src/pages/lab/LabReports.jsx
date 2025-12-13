import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';
import './LabReports.css';

const LabReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTestType, setSelectedTestType] = useState('all');
    const navigate = useNavigate();

    const testTypes = [
        { id: 'all', name: 'All Tests', color: 'from-gray-500 to-gray-600', icon: '📋' },
        { id: 'CBC', name: 'Complete Blood Count', color: 'from-red-500 to-red-600', icon: '🩸' },
        { id: 'Blood Sugar', name: 'Blood Sugar', color: 'from-blue-500 to-blue-600', icon: '🍬' },
        { id: 'Lipid Profile', name: 'Lipid Profile', color: 'from-green-500 to-green-600', icon: '💚' },
        { id: 'Liver Function', name: 'Liver Function', color: 'from-yellow-500 to-yellow-600', icon: '🫀' },
        { id: 'Kidney Function', name: 'Kidney Function', color: 'from-purple-500 to-purple-600', icon: '🫘' },
        { id: 'Thyroid', name: 'Thyroid Test', color: 'from-pink-500 to-pink-600', icon: '🦋' },
        { id: 'Urine Analysis', name: 'Urine Analysis', color: 'from-indigo-500 to-indigo-600', icon: '🧪' },
        { id: 'X-Ray', name: 'X-Ray', color: 'from-orange-500 to-orange-600', icon: '📷' },
    ];

    useEffect(() => {
        loadReports();
    }, [selectedTestType]);

    const loadReports = async () => {
        try {
            const params = selectedTestType === 'all' ? {} : { testName: selectedTestType };
            const res = await api.get('/lab-tests', { params: { ...params, status: 'completed' } });
            setReports(res.data || []);
        } catch (error) {
            console.error("Failed to load reports", error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewReport = (reportId) => {
        navigate(`/lab/process/${reportId}`);
    };

    return (
        <div className="lab-reports-page">

            {/* Header */}
            <div className="page-header">
                <h1 className="page-title">Lab Reports Management</h1>
                <p className="page-subtitle">Create new reports and view completed test results</p>
            </div>

            {/* Create Report Section */}
            <div className="create-section">
                <h2 className="section-title">
                    Create New Report
                    <span className="section-hint">Select a test type to begin</span>
                </h2>
                <div className="test-grid">
                    {testTypes.filter(t => t.id !== 'all').map(type => (
                        <div
                            key={type.id}
                            onClick={() => navigate(`/lab/create-report/${type.id}`)}
                            className="test-card"
                        >
                            <div className="test-icon">{type.icon}</div>
                            <div className="test-name">{type.name}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Filter Section */}
            <div className="filters-container">
                <h2 className="section-title">Filter Reports</h2>
                <div className="filters-wrapper">
                    {testTypes.map(type => (
                        <button
                            key={type.id}
                            onClick={() => setSelectedTestType(type.id)}
                            className={`filter-btn ${selectedTestType === type.id ? 'active' : ''}`}
                        >
                            <span>{type.icon}</span>
                            {type.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Reports Table */}
            <div className="reports-section">
                <div className="table-header">
                    <div>
                        <h3 className="table-title">
                            {selectedTestType === 'all' ? 'All Completed Reports' : `${selectedTestType} Reports`}
                        </h3>
                        <p className="table-subtitle">{reports.length} reports found</p>
                    </div>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <div className="spinner"></div>
                        <p>Loading reports...</p>
                    </div>
                ) : reports.length === 0 ? (
                    <div className="empty-state">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-lg font-medium text-gray-600">No completed reports</p>
                        <p className="text-sm text-gray-400">
                            {selectedTestType === 'all' ? 'No reports found for any test type' : `No ${selectedTestType} reports found`}
                        </p>
                    </div>
                ) : (
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Patient</th>
                                <th>Test</th>
                                <th>Doctor</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.map(report => (
                                <tr key={report._id}>
                                    <td>
                                        <div className="report-date-primary">
                                            {new Date(report.testDate || report.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="report-date-secondary">
                                            {new Date(report.testDate || report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="user-cell">
                                            <div className="avatar purple">
                                                {(report.patientId?.userId?.name || 'U')[0].toUpperCase()}
                                            </div>
                                            <div className="user-name">{report.patientId?.userId?.name || 'Unknown'}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="font-medium text-gray-700">{report.testName}</div>
                                    </td>
                                    <td>
                                        <div className="user-cell">
                                            <div className="avatar blue">
                                                {(report.doctorId?.userId?.name || 'D')[0].toUpperCase()}
                                            </div>
                                            <div className="user-name">{report.doctorId?.userId?.name || 'Unknown'}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="status-badge completed">
                                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                            {report.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => handleViewReport(report._id)}
                                            className="btn-view"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            View
                                        </button>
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

export default LabReports;
