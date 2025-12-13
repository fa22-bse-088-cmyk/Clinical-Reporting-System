import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyLabReports } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';
import { fetchSystemProfile } from '../../services/systemProfileApi';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import './PatientLabReports.css';

const PatientLabReports = () => {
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
        const loadData = async () => {
            if (!user) return;
            try {
                // Load system profile
                const profile = await fetchSystemProfile();
                setSystemProfile(profile);

                // Load lab reports
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    const data = await fetchMyLabReports(myProfile._id);
                    setReports(data || []);
                    if (data && data.length > 0) {
                        setSelectedReport(data[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const handleExportPDF = async () => {
        const input = document.getElementById('print-template');
        if (!input) {
            alert("Report not ready for printing.");
            return;
        }

        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                windowWidth: 800 // Simulate 800px width for the canvas capture
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`CRS_Lab_Report_${selectedReport?.testName || 'Premium'}.pdf`);
        } catch (error) {
            console.error("Failed to generate PDF", error);
            alert("Failed to export PDF");
        }
    };



    return (
        <div className="patient-reports-page">
            <div className="page-header">
                <h1 className="page-title">
                    <span>🧬</span> My Lab Reports
                </h1>
                <p className="page-subtitle">View and download your medical test results.</p>
            </div>

            <div className="reports-layout">
                {/* Sidebar List */}
                <div className="reports-list-panel">
                    <div className="list-header">
                        <div className="list-title">My Reports</div>
                    </div>
                    {loading ? <p className="p-4 text-gray-500">Loading...</p> : (
                        <div className="reports-list">
                            {reports.length === 0 && <p className="text-gray-500 text-center py-4">No reports found.</p>}
                            {reports.map(report => (
                                <div
                                    key={report._id}
                                    onClick={() => setSelectedReport(report)}
                                    className={`report-card ${selectedReport?._id === report._id ? 'active' : ''}`}
                                >
                                    <div className="card-header">
                                        <div className="test-name">{report.testName}</div>
                                        <div className={`status-badge ${report.status}`}>{report.status}</div>
                                    </div>
                                    <div className="report-date">
                                        📅 {new Date(report.testDate || report.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Detail View */}
                <div className="report-detail-panel">
                    {selectedReport ? (
                        <div id="report-detail-content">
                            <div className="detail-header">
                                <div>
                                    <h2 className="detail-title">{selectedReport.testName}</h2>
                                    <div className="detail-meta">
                                        <div className="meta-item">
                                            <span className="meta-label">Date</span>
                                            <span className="meta-value">{new Date(selectedReport.testDate || selectedReport.createdAt).toLocaleString()}</span>
                                        </div>
                                        <div className="meta-item">
                                            <span className="meta-label">Doctor</span>
                                            <span className="meta-value">{selectedReport.doctorId?.userId?.name || selectedReport.doctorId?.name || 'Unknown Doctor'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="results-section">
                                <h3 className="section-label">🔬 Test Results</h3>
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
                                        No quantitative results recorded.
                                    </p>
                                )}
                            </div>

                            <div className="results-section">
                                <h3 className="section-label">📝 Doctor's Comments</h3>
                                <div className="notes-box">
                                    {selectedReport.notes || 'No notes provided by the lab.'}
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t flex justify-end">
                                <button onClick={handleExportPDF} className="btn-print">
                                    Download Report as PDF 📥
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-selection">
                            <div className="empty-icon">👈</div>
                            <h3 className="empty-title">Select a Report</h3>
                            <p>Choose a report from the list to view full details.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Hidden Print Template */}
            <div style={{ position: 'fixed', top: 0, left: '-2000px', zIndex: -100 }}>
                {selectedReport && (
                    <div id="print-template" className="print-template">
                        <div className="print-header">
                            <div className="print-logo">🏥</div>
                            <div className="print-org-info">
                                <h1 className="print-org-name">{systemProfile.systemName}</h1>
                                <p>{systemProfile.address}</p>
                                <p>Tel: {systemProfile.phone} | {systemProfile.email}</p>
                            </div>
                            <div className="print-report-tag">LAB REPORT</div>
                        </div>

                        <div className="print-meta-grid">
                            <div className="print-meta-col">
                                <label>Patient Name</label>
                                <div>{user?.name || 'Guest Patient'}</div>
                                <label>Patient ID</label>
                                <div>{user?.id || user?._id || 'N/A'}</div>
                            </div>
                            <div className="print-meta-col">
                                <label>Referred By</label>
                                <div>Dr. {selectedReport.doctorName || selectedReport.doctorId?.userId?.name || selectedReport.doctorId?.name || 'Unknown'}</div>
                                <label>Report Date</label>
                                <div>{new Date(selectedReport.testDate || selectedReport.createdAt).toLocaleString()}</div>
                            </div>
                            <div className="print-meta-col">
                                <label>Lab Specimen ID</label>
                                <div>{selectedReport._id?.substring(0, 8).toUpperCase()}</div>
                                <label>Test Type</label>
                                <div>{selectedReport.testName}</div>
                            </div>
                        </div>

                        <div className="print-body">
                            <h2 className="print-section-title">Test Results</h2>
                            <table className="print-table">
                                <thead>
                                    <tr>
                                        <th>Investigation</th>
                                        <th>Result</th>
                                        <th>Unit</th>
                                        <th>Reference Range</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedReport.results?.map((res, idx) => (
                                        <tr key={idx}>
                                            <td>{res.fieldName}</td>
                                            <td style={{ fontWeight: res.isAbnormal ? 'bold' : 'normal', color: res.isAbnormal ? '#dc2626' : 'inherit' }}>
                                                {res.value} {res.isAbnormal ? '(!)' : ''}
                                            </td>
                                            <td>{res.unit}</td>
                                            <td>{res.referenceRange}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="print-comments text-left">
                                <h3 className="print-section-title">Pathologist's Impressions</h3>
                                <p className="print-notes">
                                    {selectedReport.notes || 'No specific comments.'}
                                </p>
                            </div>
                        </div>

                        <div className="print-footer">
                            <div className="print-signature">
                                <div className="signature-line"></div>
                                <p>Authorized Signatory</p>
                            </div>
                            <p className="print-disclaimer">This is an electronically generated report. Signatures are valid digitally.</p>
                            <p className="print-page-num">Page 1 of 1</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientLabReports;
