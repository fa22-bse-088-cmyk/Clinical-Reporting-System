import React, { useState, useEffect } from 'react';
import { fetchPatients, fetchDoctors, createTestRequest, fetchTestRequests } from '../../services/receptionistApi';

const LabRequestManager = () => {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        testName: '',
        priority: 'routine'
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [pData, dData, rData] = await Promise.all([
                fetchPatients(),
                fetchDoctors(),
                fetchTestRequests()
            ]);
            setPatients(pData || []);
            setDoctors(dData || []);
            setRequests(rData || []);
        } catch (error) {
            console.error("Failed to load data", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createTestRequest(formData);
            alert('Lab Request Created');
            setFormData({ ...formData, testName: '', priority: 'routine' });
            loadData(); // Refresh list
        } catch (error) {
            console.error(error);
            alert('Failed to create request');
        }
    };

    const handlePrint = (req) => {
        const printContent = `
            CLINICAL REPORTING SYSTEM
            -------------------------
            LAB REQUEST SLIP
            
            Date: ${new Date(req.createdAt).toLocaleString()}
            Patient: ${req.patientId?.userId?.name || 'N/A'}
            Test: ${req.testName}
            Priority: ${req.priority.toUpperCase()}
            Doctor: ${req.doctorId?.userId?.name || 'N/A'}
            
            -------------------------
            Bring this slip to the lab.
        `;
        const newWindow = window.open('', '', 'width=600,height=400');
        newWindow.document.write(`<pre>${printContent}</pre>`);
        newWindow.document.close();
        newWindow.print();
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Lab Requests & Slips</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Request Form */}
                <div className="bg-white p-6 rounded shadow h-fit">
                    <h2 className="text-lg font-bold mb-4">New Lab Request</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Patient</label>
                            <select
                                className="w-full border p-2 rounded"
                                value={formData.patientId}
                                onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                                required
                            >
                                <option value="">Select Patient</option>
                                {patients.map(p => (
                                    <option key={p._id} value={p._id}>{p.userId?.name} (ID: {p._id.slice(-4)})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Doctor</label>
                            <select
                                className="w-full border p-2 rounded"
                                value={formData.doctorId}
                                onChange={e => setFormData({ ...formData, doctorId: e.target.value })}
                                required
                            >
                                <option value="">Select Doctor</option>
                                {doctors.map(d => (
                                    <option key={d._id} value={d._id}>{d.userId?.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Test Name</label>
                            <input
                                className="w-full border p-2 rounded"
                                value={formData.testName}
                                onChange={e => setFormData({ ...formData, testName: e.target.value })}
                                placeholder="e.g., CBC, Lipid Profile"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Priority</label>
                            <select
                                className="w-full border p-2 rounded"
                                value={formData.priority}
                                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                            >
                                <option value="routine">Routine</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700">
                            Create Request & Print
                        </button>
                    </form>
                </div>

                {/* Recent Requests List */}
                <div className="bg-white p-6 rounded shadow">
                    <h2 className="text-lg font-bold mb-4">Recent Requests</h2>
                    <div className="overflow-y-auto max-h-[600px]">
                        {requests.length === 0 ? <p className="text-gray-500">No requests found.</p> : (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="p-2">Date</th>
                                        <th className="p-2">Patient</th>
                                        <th className="p-2">Test</th>
                                        <th className="p-2">Status</th>
                                        <th className="p-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map(req => (
                                        <tr key={req._id} className="border-t hover:bg-gray-50">
                                            <td className="p-2">{new Date(req.createdAt).toLocaleDateString()}</td>
                                            <td className="p-2">{req.patientId?.userId?.name || 'Unknown'}</td>
                                            <td className="p-2">{req.testName}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-0.5 rounded text-xs ${req.status === 'done' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td className="p-2">
                                                <button onClick={() => handlePrint(req)} className="text-blue-600 hover:underline">Print</button>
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

export default LabRequestManager;
