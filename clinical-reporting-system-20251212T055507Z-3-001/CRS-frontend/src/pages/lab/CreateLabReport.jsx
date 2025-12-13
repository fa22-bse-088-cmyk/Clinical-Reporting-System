import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../config/api';
import './CreateLabReport.css';

const CreateLabReport = () => {
    const { testType } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        testName: testType || '',
        results: [],
        notes: ''
    });

    // Test templates with fields
    const testTemplates = {
        'CBC': [
            { name: 'Hemoglobin', unit: 'g/dL', reference: '13-17 (M), 12-15 (F)' },
            { name: 'WBC Count', unit: '10^3/μL', reference: '4.5-11.0' },
            { name: 'RBC Count', unit: '10^6/μL', reference: '4.5-5.5 (M), 4.0-5.0 (F)' },
            { name: 'Platelet Count', unit: '10^3/μL', reference: '150-400' },
            { name: 'Hematocrit', unit: '%', reference: '40-50 (M), 36-44 (F)' }
        ],
        'Blood Sugar': [
            { name: 'Fasting Blood Sugar', unit: 'mg/dL', reference: '70-100' },
            { name: 'Random Blood Sugar', unit: 'mg/dL', reference: '<140' },
            { name: 'HbA1c', unit: '%', reference: '<5.7' }
        ],
        'Lipid Profile': [
            { name: 'Total Cholesterol', unit: 'mg/dL', reference: '<200' },
            { name: 'LDL Cholesterol', unit: 'mg/dL', reference: '<100' },
            { name: 'HDL Cholesterol', unit: 'mg/dL', reference: '>40 (M), >50 (F)' },
            { name: 'Triglycerides', unit: 'mg/dL', reference: '<150' }
        ],
        'Liver Function': [
            { name: 'ALT (SGPT)', unit: 'U/L', reference: '7-56' },
            { name: 'AST (SGOT)', unit: 'U/L', reference: '10-40' },
            { name: 'Bilirubin Total', unit: 'mg/dL', reference: '0.1-1.2' },
            { name: 'Alkaline Phosphatase', unit: 'U/L', reference: '44-147' }
        ],
        'Kidney Function': [
            { name: 'Creatinine', unit: 'mg/dL', reference: '0.7-1.3 (M), 0.6-1.1 (F)' },
            { name: 'Blood Urea Nitrogen', unit: 'mg/dL', reference: '7-20' },
            { name: 'Uric Acid', unit: 'mg/dL', reference: '3.5-7.2 (M), 2.6-6.0 (F)' }
        ],
        'Thyroid': [
            { name: 'TSH', unit: 'μIU/mL', reference: '0.4-4.0' },
            { name: 'T3', unit: 'ng/dL', reference: '80-200' },
            { name: 'T4', unit: 'μg/dL', reference: '5-12' }
        ],
        'Urine Analysis': [
            { name: 'Color', unit: '', reference: 'Yellow/Amber' },
            { name: 'pH', unit: '', reference: '4.5-8.0' },
            { name: 'Specific Gravity', unit: '', reference: '1.005-1.030' },
            { name: 'Protein', unit: '', reference: 'Negative' },
            { name: 'Glucose', unit: '', reference: 'Negative' }
        ],
        'blood count': [ // Add lowercase version for matching
            { name: 'Hemoglobin', unit: 'g/dL', reference: '13-17 (M), 12-15 (F)' },
            { name: 'WBC Count', unit: '10^3/μL', reference: '4.5-11.0' },
            { name: 'RBC Count', unit: '10^6/μL', reference: '4.5-5.5 (M), 4.0-5.0 (F)' },
            { name: 'Platelet Count', unit: '10^3/μL', reference: '150-400' },
            { name: 'Hematocrit', unit: '%', reference: '40-50 (M), 36-44 (F)' }
        ]
    };

    const template = testTemplates[testType] || testTemplates[testType?.toLowerCase()] || [];

    useEffect(() => {
        loadData();
        initializeResults();

        // Auto-fill from query params
        const patientId = searchParams.get('patientId');
        const doctorId = searchParams.get('doctorId');
        if (patientId || doctorId) {
            setFormData(prev => ({
                ...prev,
                patientId: patientId || '',
                doctorId: doctorId || ''
            }));
        }
    }, [testType, searchParams]);

    const loadData = async () => {
        try {
            const [patientsRes, doctorsRes] = await Promise.all([
                api.get('/patients'),
                api.get('/doctors')
            ]);
            setPatients(patientsRes.data);
            setDoctors(doctorsRes.data);
        } catch (error) {
            console.error("Failed to load data", error);
        }
    };

    const initializeResults = () => {
        const initialResults = template.map(field => ({
            fieldName: field.name,
            value: '',
            unit: field.unit,
            referenceRange: field.reference,
            isAbnormal: false
        }));
        setFormData(prev => ({ ...prev, results: initialResults, testName: testType }));
    };

    // Function to check if value is abnormal based on reference range
    const isValueAbnormal = (value, referenceRange) => {
        if (!value || !referenceRange) return false;

        const numValue = parseFloat(value);
        if (isNaN(numValue)) return false;

        // Handle different reference range formats
        // Format: "min-max" (e.g., "70-100")
        const rangeMatch = referenceRange.match(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)/);
        if (rangeMatch) {
            const min = parseFloat(rangeMatch[1]);
            const max = parseFloat(rangeMatch[2]);
            return numValue < min || numValue > max;
        }

        // Format: "<value" (e.g., "<200")
        const lessThanMatch = referenceRange.match(/<\s*(\d+\.?\d*)/);
        if (lessThanMatch) {
            const maxValue = parseFloat(lessThanMatch[1]);
            return numValue >= maxValue;
        }

        // Format: ">value" (e.g., ">40")
        const greaterThanMatch = referenceRange.match(/>\s*(\d+\.?\d*)/);
        if (greaterThanMatch) {
            const minValue = parseFloat(greaterThanMatch[1]);
            return numValue <= minValue;
        }

        return false;
    };

    const handleResultChange = (index, value) => {
        const newResults = [...formData.results];
        newResults[index].value = value;

        // Auto-detect if value is abnormal
        const referenceRange = newResults[index].referenceRange;
        newResults[index].isAbnormal = isValueAbnormal(value, referenceRange);

        setFormData({ ...formData, results: newResults });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                testDate: new Date(),
                status: 'completed'
            };
            console.log('Sending payload:', payload);

            const response = await api.post('/lab-tests', payload);
            console.log('Response:', response);

            // Update request status if requestId is present
            const requestId = searchParams.get('requestId');
            if (requestId) {
                try {
                    await api.patch(`/test-requests/${requestId}/status`, { status: 'done' });
                } catch (err) {
                    console.error("Failed to update request status", err);
                }
            }

            alert('Lab report created successfully!');
            navigate('/lab/reports');
        } catch (error) {
            console.error("Full error:", error);
            console.error("Error response:", error.response);
            const errorMsg = error.response?.data?.message || error.message || "Unknown error";
            alert(`Failed to create report: ${errorMsg}`);
        }
    };

    return (
        <div className="create-report-page">
            <div className="page-header-row">
                <h1 className="page-title">Create {testType} Report</h1>
                <button onClick={() => navigate('/lab/reports')} className="btn-back">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Reports
                </button>
            </div>

            <form onSubmit={handleSubmit} className="report-form">
                <div className="form-grid">
                    <div className="form-group">
                        <label className="form-label">Patient *</label>
                        <select
                            className="form-select"
                            value={formData.patientId}
                            onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                            required
                        >
                            <option value="">Select Patient</option>
                            {patients.map(p => (
                                <option key={p._id} value={p._id}>{p.userId?.name || 'Unknown'}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Doctor *</label>
                        <select
                            className="form-select"
                            value={formData.doctorId}
                            onChange={e => setFormData({ ...formData, doctorId: e.target.value })}
                            required
                        >
                            <option value="">Select Doctor</option>
                            {doctors.map(d => (
                                <option key={d._id} value={d._id}>{d.userId?.name || 'Unknown'}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="results-section">
                    <h3 className="section-title">Test Results</h3>
                    <div className="results-table-wrapper">
                        <table className="results-table">
                            <thead>
                                <tr>
                                    <th>Parameter</th>
                                    <th>Value</th>
                                    <th>Unit</th>
                                    <th>Reference Range</th>
                                </tr>
                            </thead>
                            <tbody>
                                {formData.results.map((result, index) => (
                                    <tr key={index}>
                                        <td className="result-name">{result.fieldName}</td>
                                        <td>
                                            <input
                                                type="text"
                                                className="result-input"
                                                value={result.value}
                                                onChange={e => handleResultChange(index, e.target.value)}
                                                required
                                            />
                                        </td>
                                        <td className="result-unit">{result.unit}</td>
                                        <td>
                                            <span className="result-reference">{result.referenceRange}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">Notes</label>
                    <textarea
                        className="form-textarea"
                        rows="4"
                        value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Additional notes, clinical observations, or remarks..."
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        onClick={() => navigate('/lab/reports')}
                        className="btn-cancel"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-submit"
                    >
                        Create Report
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateLabReport;
