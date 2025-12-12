import React, { useState, useEffect } from 'react';
import { listTestRequests, listLabTests, createLabTest } from '../../services/labApi';
import { useNavigate } from 'react-router-dom';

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
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Lab Dashboard</h1>

            <div className="grid grid-cols-1 gap-8">
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded shadow-sm">
                        <h3 className="text-blue-800 font-bold">New Requests</h3>
                        <p className="text-2xl font-bold text-blue-900">{pendingRequests.length}</p>
                    </div>
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded shadow-sm">
                        <h3 className="text-yellow-800 font-bold">In Progress</h3>
                        <p className="text-2xl font-bold text-yellow-900">{myTests.filter(t => t.status === 'in-progress').length}</p>
                    </div>
                </div>

                {/* Pending Requests Section */}
                <div className="bg-white p-6 rounded shadow">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Incoming Test Requests</h2>
                    {loading ? <p>Loading...</p> : (
                        <div className="overflow-auto">
                            {pendingRequests.length === 0 ? <p className="text-gray-500">No pending requests.</p> : (
                                <table className="w-full text-left">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="p-3">Date</th>
                                            <th className="p-3">Patient</th>
                                            <th className="p-3">Test</th>
                                            <th className="p-3">Doctor</th>
                                            <th className="p-3">Priority</th>
                                            <th className="p-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pendingRequests.map(req => (
                                            <tr key={req._id} className="border-t hover:bg-gray-50">
                                                <td className="p-3">{new Date(req.createdAt).toLocaleDateString()}</td>
                                                <td className="p-3">{req.patientId?.userId?.name || 'Unknown'}</td>
                                                <td className="p-3 font-medium">{req.testName}</td>
                                                <td className="p-3">{req.doctorId?.userId?.name || 'Unknown'}</td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded text-xs uppercase font-bold ${req.priority === 'urgent' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {req.priority}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <button
                                                        onClick={() => handleAccept(req)}
                                                        className="bg-blue-600 text-white px-4 py-1.5 rounded hover:bg-blue-700 text-sm"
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
                <div className="bg-white p-6 rounded shadow">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">My Active Tests</h2>
                    <div className="overflow-auto">
                        {myTests.length === 0 ? <p className="text-gray-500">No active tests.</p> : (
                            <table className="w-full text-left">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-3">Started</th>
                                        <th className="p-3">Patient</th>
                                        <th className="p-3">Test</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myTests.map(test => (
                                        <tr key={test._id} className="border-t hover:bg-gray-50">
                                            <td className="p-3">{new Date(test.createdAt).toLocaleDateString()}</td>
                                            <td className="p-3">{test.patientId?.name || 'Unknown'}</td>
                                            <td className="p-3">{test.testName}</td>
                                            <td className="p-3">
                                                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs uppercase font-bold">
                                                    {test.status}
                                                </span>
                                            </td>
                                            <td className="p-3">
                                                <button
                                                    onClick={() => handleProcess(test._id)}
                                                    className="bg-green-600 text-white px-4 py-1.5 rounded hover:bg-green-700 text-sm"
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
        </div>
    );
};

export default LabDashboard;
