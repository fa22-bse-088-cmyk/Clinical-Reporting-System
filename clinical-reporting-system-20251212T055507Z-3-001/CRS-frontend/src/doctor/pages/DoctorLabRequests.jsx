import React, { useState, useEffect } from 'react';
import { fetchPatients, createLabRequest, getLabRequests, fetchDoctors } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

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

    // We need the doctor's profile ID (which is in the Doctor model, linked to User)
    // For now, we might need to fetch the doctor profile. 
    // Assuming backend handles "current doctor" or we pass the ID if available in context.
    // If not available in context, we might rely on backend to infer from logged-in user, 
    // OR we fetch the doctor profile on mount. 
    // Let's assume for this MVP we can pass the doctorId if we have it, 
    // or the backend uses req.user to find the doctor profile. 
    // Checking TestRequestController... it expects doctorId in body. 
    // We need to fetch the current doctor's profile ID. 

    // Quick fix: Fetch doctor profile based on user._id
    // But for now, let's just load patients and existing requests.

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [pData, rData] = await Promise.all([
                fetchPatients(),
                getLabRequests() // We might want to filter by doctorId later
            ]);
            setPatients(pData || []);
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

        // We need to find the doctor profile ID corresponding to this user.
        // Ideally checking "doctors" endpoint or storing it in session.
        // For this step, I'll fetch doctor profile first or assume backend can handle it?
        // Let's try to get doctor ID from a "me" endpoint or just list doctors and find self.
        // Actually, the easiest way is to pass user._id and let backend resolve, 
        // OR find the doctor document that matches user._id.

        // Let's fetch doctors and find my ID.
        try {
            const docRes = await fetchDoctors();
            console.log('All doctors:', docRes);
            console.log('Current user:', user);

            const myProfile = docRes.find(d => d.userId?._id === user.id || d.userId?._id === user._id || d.userId === user.id);
            console.log('My doctor profile:', myProfile);

            if (!myProfile) {
                alert("Could not find your Doctor Profile. Please contact admin.");
                return;
            }

            const payload = {
                ...formData,
                doctorId: myProfile._id
            };
            console.log('Sending lab request:', payload);

            await createLabRequest(payload);
            alert('Lab Request Sent Successfully');
            setFormData({ patientId: '', testName: '', priority: 'routine' });
            loadData();
        } catch (error) {
            console.error('Full error:', error);
            console.error('Error response:', error.response);
            const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
            alert(`Failed to send request: ${errorMsg}`);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Order Lab Test</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded shadow h-fit">
                    <h2 className="text-lg font-bold mb-4">New Request</h2>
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
                                {patients.filter(p => p.userId).map(p => (
                                    <option key={p._id} value={p._id}>{p.userId.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Test Name</label>
                            <input
                                className="w-full border p-2 rounded"
                                value={formData.testName}
                                onChange={e => setFormData({ ...formData, testName: e.target.value })}
                                placeholder="e.g. Blood Count, X-Ray"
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
                        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">
                            Send Request
                        </button>
                    </form>
                </div>

                <div className="bg-white p-6 rounded shadow">
                    <h2 className="text-lg font-bold mb-4">Recent Requests</h2>
                    {loading ? <p>Loading...</p> : (
                        <div className="overflow-auto max-h-[500px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-2">Date</th>
                                        <th className="p-2">Patient</th>
                                        <th className="p-2">Test</th>
                                        <th className="p-2">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map(req => (
                                        <tr key={req._id} className="border-t">
                                            <td className="p-2">{new Date(req.createdAt).toLocaleDateString()}</td>
                                            <td className="p-2">{req.patientId?.userId?.name || 'Unknown'}</td>
                                            <td className="p-2">{req.testName}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-1 rounded text-xs ${req.status === 'done' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorLabRequests;
