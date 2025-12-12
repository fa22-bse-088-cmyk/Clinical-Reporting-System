import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyLabReports } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';

const PatientLabReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            try {
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    const data = await fetchMyLabReports(myProfile._id);
                    setReports(data || []);
                }
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">My Lab Reports</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-white p-4 rounded shadow h-[calc(100vh-150px)] overflow-auto">
                    <h2 className="text-lg font-bold mb-4">Available Reports</h2>
                    {loading ? <p>Loading...</p> : (
                        <ul className="space-y-2">
                            {reports.length === 0 && <p className="text-gray-500">No reports found.</p>}
                            {reports.map(report => (
                                <li
                                    key={report._id}
                                    onClick={() => setSelectedReport(report)}
                                    className={`p-3 border rounded cursor-pointer hover:bg-blue-50 ${selectedReport?._id === report._id ? 'bg-blue-100 border-blue-500' : ''}`}
                                >
                                    <div className="font-bold">{report.testName}</div>
                                    <div className="text-xs text-gray-500 flex justify-between mt-1">
                                        <span>{new Date(report.testDate).toLocaleDateString()}</span>
                                        <span className={`px-1 rounded ${report.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{report.status}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="md:col-span-2 bg-white p-6 rounded shadow h-fit min-h-[400px]">
                    {selectedReport ? (
                        <div>
                            <div className="flex justify-between items-center border-b pb-4 mb-4">
                                <div>
                                    <h2 className="text-xl font-bold">{selectedReport.testName}</h2>
                                    <p className="text-gray-500 text-sm">Date: {new Date(selectedReport.testDate).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-sm">Status: {selectedReport.status?.toUpperCase()}</p>
                                    <p className="text-xs text-gray-500">Doctor: {selectedReport.doctorId?.name || 'Dr. Smith'}</p>
                                </div>
                            </div>

                            <div className="mb-6">
                                <h3 className="font-bold mb-2">Results</h3>
                                {selectedReport.results && selectedReport.results.length > 0 ? (
                                    <table className="w-full text-sm border">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="p-2 border">Parameter</th>
                                                <th className="p-2 border">Value</th>
                                                <th className="p-2 border">Unit</th>
                                                <th className="p-2 border">Reference</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedReport.results.map((res, idx) => (
                                                <tr key={idx} className={res.isAbnormal ? 'bg-red-50' : ''}>
                                                    <td className="p-2 border">{res.fieldName}</td>
                                                    <td className={`p-2 border ${res.isAbnormal ? 'font-bold text-red-600' : ''}`}>{res.value}</td>
                                                    <td className="p-2 border">{res.unit}</td>
                                                    <td className="p-2 border">{res.referenceRange}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : <p className="text-gray-500 italic">No detailed results available.</p>}
                            </div>

                            <div className="mb-4">
                                <h3 className="font-bold mb-1">Notes</h3>
                                <p className="bg-gray-50 p-3 rounded border">{selectedReport.notes || 'No notes.'}</p>
                            </div>

                            <div className="flex justify-end pt-4 border-t">
                                <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded">Print Report</button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">
                            Select a report to view details
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientLabReports;
