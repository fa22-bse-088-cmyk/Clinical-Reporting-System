import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';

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
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Lab Reports Management</h1>
                    <p className="text-gray-600">Create new reports and view completed test results</p>
                </div>

                {/* Create Report Section */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold text-gray-800">Create New Report</h2>
                        <span className="text-sm text-gray-500">Select a test type to begin</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                        {testTypes.filter(t => t.id !== 'all').map(type => (
                            <button
                                key={type.id}
                                onClick={() => navigate(`/lab/create-report/${type.id}`)}
                                className={`group relative bg-gradient-to-br ${type.color} text-white p-4 rounded-xl hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-2xl`}
                            >
                                <div className="text-3xl mb-2">{type.icon}</div>
                                <div className="text-xs font-semibold text-center leading-tight">{type.name}</div>
                                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-xl transition-opacity"></div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filter Section */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Filter Reports</h2>
                    <div className="flex flex-wrap gap-2">
                        {testTypes.map(type => (
                            <button
                                key={type.id}
                                onClick={() => setSelectedTestType(type.id)}
                                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${selectedTestType === type.id
                                        ? `bg-gradient-to-r ${type.color} text-white shadow-lg scale-105`
                                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                <span className="mr-2">{type.icon}</span>
                                {type.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reports Table */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800">
                            {selectedTestType === 'all' ? 'All Completed Reports' : `${selectedTestType} Reports`}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">{reports.length} reports found</p>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                            <p className="mt-4 text-gray-600">Loading reports...</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="mt-4 text-gray-600 text-lg">No completed reports</p>
                            <p className="text-gray-400 text-sm">
                                {selectedTestType === 'all' ? 'No reports found for any test type' : `No ${selectedTestType} reports found`}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date & Time</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Test</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Doctor</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {reports.map(report => (
                                        <tr key={report._id} className="hover:bg-indigo-50 transition-colors duration-150">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {new Date(report.testDate || report.createdAt).toLocaleDateString()}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {new Date(report.testDate || report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                                                        {(report.patientId?.userId?.name || 'U')[0].toUpperCase()}
                                                    </div>
                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900">{report.patientId?.userId?.name || 'Unknown'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                                                    {report.testName}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                                                        {(report.doctorId?.userId?.name || 'D')[0].toUpperCase()}
                                                    </div>
                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900">{report.doctorId?.userId?.name || 'Unknown'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                    {report.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleViewReport(report._id)}
                                                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transform hover:scale-105 transition-all duration-150 shadow-md hover:shadow-lg"
                                                >
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    View Details
                                                </button>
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

export default LabReports;
