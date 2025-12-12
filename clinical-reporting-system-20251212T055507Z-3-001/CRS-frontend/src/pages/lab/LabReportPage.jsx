import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { listLabTests, updateLabTestStatus } from '../../services/labApi';
import './LabReportPage.css';

const LabReportPage = () => {
    const { user } = useAuth();
    const [tests, setTests] = useState([]);

    useEffect(() => {
        const load = async () => {
            const params = {};
            if (user?.role === 'patient' && user.patientProfileId) params.patientId = user.patientProfileId;
            if (user?.role === 'doctor' && user.doctorProfileId) params.doctorId = user.doctorProfileId;
            const data = await listLabTests(params);
            setTests(data);
        };
        load();
    }, [user]);

    const handleStatusChange = async (id, newStatus) => {
        const updated = await updateLabTestStatus(id, newStatus);
        setTests(tests.map(t => (t._id === id ? updated : t)));
    };

    return (
        <div className="lab-page">
            <h2 className="text-2xl mb-4">Lab Management</h2>

            <div className="table-container shadow rounded bg-white p-4">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Test ID</th>
                            <th>Patient ID</th>
                            <th>Test Name</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tests.map(test => (
                            <tr key={test._id}>
                                <td>#{test._id.slice(-6)}</td>
                                <td>#{test.patientId?._id?.slice(-6) || test.patientId}</td>
                                <td>{test.testName}</td>
                                <td>
                                    <span className={`status-badge status-${test.status}`}>
                                        {test.status}
                                    </span>
                                </td>
                                <td>
                                    {user.role === 'lab' && test.status !== 'completed' && (
                                        <div className="action-buttons">
                                            {test.status === 'pending' && (
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleStatusChange(test._id, 'in-progress')}
                                                >
                                                    Start Process
                                                </button>
                                            )}
                                            {test.status === 'in-progress' && (
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => handleStatusChange(test._id, 'completed')}
                                                >
                                                    Upload Report
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    {test.reportUrl && (
                                        <a href={test.reportUrl} target="_blank" rel="noopener noreferrer" className="link-blue">
                                            View Report
                                        </a>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LabReportPage;
