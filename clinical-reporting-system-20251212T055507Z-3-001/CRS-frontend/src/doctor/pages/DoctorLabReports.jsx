import React, { useState, useEffect } from 'react';
import { getLabTests, fetchDoctors } from '../../services/doctorApi';
import { fetchSystemProfile } from '../../services/systemProfileApi';
import { useAuth } from '../../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import '../../doctor/styles/DoctorLabReports.css';

const DoctorLabReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);
    const [systemProfile, setSystemProfile] = useState({
        systemName: 'Clinical Reporting System',
        phone: '+1 (555) 123-4567',
        email: 'info@crs-health.com',
        address: '123 Healthcare Ave, Medical District, NY 10001'
    });

    useEffect(() => {
        const loadReports = async () => {
            if (!user) return;
            try {
                // Load system profile
                const profile = await fetchSystemProfile();
                setSystemProfile(profile);

                // Fetch doctors to find current profile
                const doctors = await fetchDoctors();
                const myProfile = doctors.find(d => d.userId?._id === user.id || d.userId?._id === user._id || d.userId === user.id);

                if (myProfile) {
                    const allTests = await getLabTests({ doctorId: myProfile._id });
                    // Filter out tests without valid patient data if desired, or keep all
                    // For now, let's keep all but handle missing names in UI
                    const validTests = allTests.filter(t => t.patientId && t.patientId.userId);
                    setReports(validTests);

                    if (validTests.length > 0) {
                        setSelectedReport(validTests[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadReports();
    }, [user]);

    const handleExportPDF = async () => {
        const input = document.getElementById('pdf-template');
        if (!input) {
            alert('Report not ready for printing.');
            return;
        }

        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Lab_Report_${selectedReport?.testName || 'Unknown'}.pdf`);
        } catch (error) {
            console.error("Failed to generate PDF", error);
            alert("Failed to export PDF");
        }
    };

    return (
        <div className="lab-reports-page">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Lab Reports</h1>

            <div className="reports-layout">
                {/* List Panel */}
                <div className="reports-list-panel">
                    <h2 className="panel-title">Patient Reports</h2>
                    {loading ? <p className="text-gray-400 text-center py-4">Loading...</p> : (
                        <div className="reports-list">
                            {reports.length === 0 && <p className="text-gray-500 text-center">No reports found.</p>}
                            {reports.map(report => (
                                <div
                                    key={report._id}
                                    onClick={() => setSelectedReport(report)}
                                    className={`report-item ${selectedReport?._id === report._id ? 'active' : ''}`}
                                >
                                    <div className="item-header">
                                        <span className="item-patient">{report.patientId?.userId?.name || 'Unknown Patient'}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded ${report.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {report.status}
                                        </span>
                                    </div>
                                    <div className="item-test">{report.testName}</div>
                                    <div className="item-meta">
                                        <span>{new Date(report.testDate || report.createdAt).toLocaleDateString()}</span>
                                        <span>ID: {report._id.slice(-4)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Detail Panel */}
                <div className="report-detail-panel">
                    {selectedReport ? (
                        <div id="report-content" className="p-4 bg-white">
                            <div className="report-header">
                                <div>
                                    <h2 className="report-title-large">{selectedReport.testName}</h2>
                                    <p className="report-patient-info">
                                        Patient: <span className="font-semibold text-gray-900">{selectedReport.patientId?.userId?.name}</span>
                                    </p>
                                    <p className="text-sm text-gray-400 mt-1">
                                        Date: {new Date(selectedReport.testDate || selectedReport.createdAt).toLocaleString()}
                                    </p>
                                </div>
                                <div className="report-status-box">
                                    <span className="status-label">Status</span>
                                    <span className="status-value">{selectedReport.status}</span>
                                </div>
                            </div>

                            <div className="results-section">
                                <h3 className="section-title">
                                    <span>🔬</span> Test Results
                                </h3>
                                {selectedReport.results && selectedReport.results.length > 0 ? (
                                    <table className="results-table">
                                        <thead>
                                            <tr>
                                                <th>Parameter</th>
                                                <th>Value</th>
                                                <th>Unit</th>
                                                <th>Ref. Range</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedReport.results.map((res, idx) => (
                                                <tr key={idx} className={res.isAbnormal ? 'row-abnormal' : ''}>
                                                    <td>{res.fieldName}</td>
                                                    <td className={res.isAbnormal ? 'value-abnormal' : 'font-medium'}>
                                                        {res.value}
                                                    </td>
                                                    <td>{res.unit}</td>
                                                    <td>{res.referenceRange}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <p className="text-gray-500 italic p-4 bg-gray-50 rounded border border-dashed">
                                        No quantitative results recorded yet.
                                    </p>
                                )}
                            </div>

                            <div className="mb-6">
                                <h3 className="section-title">
                                    <span>📝</span> Comments
                                </h3>
                                <div className="p-4 bg-gray-50 rounded-lg border text-gray-700">
                                    {selectedReport.notes || 'No notes provided by the lab.'}
                                </div>
                            </div>

                            {selectedReport.attachments && selectedReport.attachments.length > 0 && (
                                <div>
                                    <h3 className="section-title">
                                        <span>📎</span> Attachments
                                    </h3>
                                    <div className="flex gap-2 flex-wrap">
                                        {selectedReport.attachments.map((att, i) => (
                                            <a
                                                key={i}
                                                href={att.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-3 py-2 bg-blue-50 text-blue-600 rounded border border-blue-100 hover:bg-blue-100 text-sm font-medium transition-colors"
                                            >
                                                📄 {att.name || `Attachment ${i + 1}`}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-8 pt-6 border-t flex justify-end">
                                <button onClick={handleExportPDF} className="btn-print bg-indigo-600 text-white hover:bg-indigo-700">
                                    Export as PDF 📄
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-selection">
                            <div className="empty-icon">👈</div>
                            <h3 className="text-xl font-bold mb-2">Select a Report</h3>
                            <p>Choose a report from the list to view full details.</p>
                        </div>
                    )}               </div>
            </div>

            {/* Hidden PDF Template */}
            {selectedReport && (
                <div id="pdf-template" style={{ position: 'absolute', left: '-9999px', width: '210mm', padding: '20mm', backgroundColor: '#ffffff' }}>
                    <div style={{ fontFamily: 'Arial, sans-serif', color: '#333' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '3px solid #2563eb', paddingBottom: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ fontSize: '48px' }}>🏥</div>
                                <div>
                                    <h1 style={{ margin: 0, fontSize: '24px', color: '#2563eb', fontWeight: 'bold' }}>{systemProfile.systemName}</h1>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>{systemProfile.address}</p>
                                    <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#666' }}>Tel: {systemProfile.phone} | {systemProfile.email}</p>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2563eb' }}>LAB REPORT</div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '25px', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>PATIENT NAME</div>
                                    <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{selectedReport.patientId?.userId?.name || 'N/A'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>TEST NAME</div>
                                    <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{selectedReport.testName}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>DOCTOR</div>
                                    <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{selectedReport.doctorId?.userId?.name || 'N/A'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>TEST DATE</div>
                                    <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{new Date(selectedReport.testDate || selectedReport.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '25px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px', color: '#1e293b' }}>Test Results</h3>
                            {selectedReport.results && selectedReport.results.length > 0 ? (
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Parameter</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Value</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Unit</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Reference Range</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedReport.results.map((res, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: res.isAbnormal ? '#fef2f2' : 'transparent' }}>
                                                <td style={{ padding: '12px' }}>{res.fieldName}</td>
                                                <td style={{ padding: '12px', fontWeight: res.isAbnormal ? 'bold' : 'normal', color: res.isAbnormal ? '#dc2626' : '#000' }}>
                                                    {res.value}
                                                </td>
                                                <td style={{ padding: '12px' }}>{res.unit}</td>
                                                <td style={{ padding: '12px' }}>{res.referenceRange}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p style={{ color: '#64748b', fontStyle: 'italic' }}>No quantitative results recorded.</p>
                            )}
                        </div>

                        {selectedReport.notes && (
                            <div style={{ marginBottom: '25px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#1e293b' }}>Comments</h3>
                                <div style={{ backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6' }}>
                                    {selectedReport.notes}
                                </div>
                            </div>
                        )}

                        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>
                            <p style={{ margin: 0 }}>This is a computer-generated report. Generated on {new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorLabReports;
