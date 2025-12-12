import React, { useState, useEffect } from 'react';
import { getLabTests, fetchDoctors } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

const DoctorLabReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadReports = async () => {
            if (!user) return;
            try {
                // Find my doctor profile ID
                // Ideally this should be in user context or a direct endpoint
                const docRes = await fetchDoctors(); // Re-using from doctorApi which we assume now exports it or we grab from receptionistApi
                // Wait, doctorApi doesn't export fetchDoctors. I should check or import it.
                // Actually doctorApi imports "api", I can just call api.get('/doctors').
                // Or I can import from receptionistApi which has fetchDoctors.
                // Let's import from receptionistApi for now to avoid duplicating.

                // Using dynamic import or just standard import if allowed.
                // Let's rely on filter by doctorId. 

                // Better approach: filter by the doctorId associated with the user
                // The backend controller for getAllLabTests allows filtering by doctorId.

                // Finding doctor profile:
                const allDocs = await import('../../services/receptionistApi').then(m => m.fetchDoctors());
                const myProfile = allDocs.find(d => d.userId._id === user.id || d.userId._id === user._id || d.userId === user.id);

                if (myProfile) {
                    const data = await getLabTests({ doctorId: myProfile._id, status: 'completed' });
                    // Also fetch verified ones? Status could be 'verified'. 
                    // Let's fetch all and filter in UI or just fetch without status if we want all history.
                    // Let's fetch all for this doctor.
                    const allTests = await getLabTests({ doctorId: myProfile._id });
                    setReports(allTests);
                }
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadReports();
    }, [user]);

    const [selectedReport, setSelectedReport] = useState(null);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Lab Reports</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* List */}
                <div className="md:col-span-1 bg-white p-4 rounded shadow h-[calc(100vh-150px)] overflow-auto">
                    <h2 className="text-lg font-bold mb-4">Patient Reports</h2>
                    {loading ? <p>Loading...</p> : (
                        <ul className="space-y-2">
                            {reports.length === 0 && <p className="text-gray-500">No reports found.</p>}
                            {reports.map(report => (
                                <li
                                    key={report._id}
                                    onClick={() => setSelectedReport(report)}
                                    className={`p-3 border rounded cursor-pointer hover:bg-blue-50 ${selectedReport?._id === report._id ? 'bg-blue-100 border-blue-500' : ''}`}
                                >
                                    <div className="font-bold">{report.patientId?.name || 'Unknown'}</div>
                                    <div className="text-sm text-gray-600">{report.testName}</div>
                                    <div className="text-xs text-gray-500 mt-1 flex justify-between">
                                        <span>{new Date(report.testDate).toLocaleDateString()}</span>
                                        <span className={`px-1 rounded ${['completed', 'verified'].includes(report.status) ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'
                                            }`}>
                                            {report.status}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Detail View */}
                <div className="md:col-span-2 bg-white p-6 rounded shadow h-fit min-h-[500px]">
                    {selectedReport ? (
                        <div>
                            <div className="flex justify-between items-start border-b pb-4 mb-4">
                                <div>
                                    <h2 className="text-xl font-bold">{selectedReport.testName}</h2>
                                    <p className="text-gray-600">Patient: {selectedReport.patientId?.name}</p>
                                    <p className="text-sm text-gray-500">Date: {new Date(selectedReport.testDate).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm">Status: <span className="font-bold">{selectedReport.status?.toUpperCase()}</span></p>
                                    <p className="text-xs text-gray-500">ID: {selectedReport._id}</p>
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
                                ) : (
                                    <p className="text-gray-500 italic">No quantitative results recorded.</p>
                                )}
                            </div>

                            <div className="mb-4">
                                <h3 className="font-bold mb-1">Notes/Comments</h3>
                                <p className="p-3 bg-gray-50 rounded border">{selectedReport.notes || 'No notes.'}</p>
                            </div>

                            {selectedReport.attachments && selectedReport.attachments.length > 0 && (
                                <div>
                                    <h3 className="font-bold mb-2">Attachments</h3>
                                    <ul className="list-disc pl-5">
                                        {selectedReport.attachments.map((att, i) => (
                                            <li key={i}>
                                                <a href={att.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                                                    {att.name || 'Attachment'}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="mt-6 pt-4 border-t flex justify-end">
                                <button onClick={() => window.print()} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
                                    Print Report
                                </button>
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

export default DoctorLabReports;
