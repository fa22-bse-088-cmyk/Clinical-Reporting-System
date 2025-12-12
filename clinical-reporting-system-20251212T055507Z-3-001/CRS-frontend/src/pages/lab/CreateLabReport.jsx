import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../config/api';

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

    const handleResultChange = (index, value) => {
        const newResults = [...formData.results];
        newResults[index].value = value;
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
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Create {testType} Report</h1>
                <button onClick={() => navigate('/lab/reports')} className="text-gray-600 hover:text-gray-800">
                    ← Back to Reports
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Patient *</label>
                        <select
                            className="w-full border p-2 rounded"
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
                    <div>
                        <label className="block text-sm font-medium mb-1">Doctor *</label>
                        <select
                            className="w-full border p-2 rounded"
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

                <div>
                    <h3 className="font-bold text-lg mb-3">Test Results</h3>
                    <div className="border rounded overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-3 text-left">Parameter</th>
                                    <th className="p-3 text-left">Value</th>
                                    <th className="p-3 text-left">Unit</th>
                                    <th className="p-3 text-left">Reference Range</th>
                                </tr>
                            </thead>
                            <tbody>
                                {formData.results.map((result, index) => (
                                    <tr key={index} className="border-t">
                                        <td className="p-3 font-medium">{result.fieldName}</td>
                                        <td className="p-3">
                                            <input
                                                type="text"
                                                className="w-full border p-1 rounded"
                                                value={result.value}
                                                onChange={e => handleResultChange(index, e.target.value)}
                                                required
                                            />
                                        </td>
                                        <td className="p-3 text-gray-600">{result.unit}</td>
                                        <td className="p-3 text-gray-600 text-xs">{result.referenceRange}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Notes</label>
                    <textarea
                        className="w-full border p-2 rounded"
                        rows="4"
                        value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Additional notes or observations..."
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => navigate('/lab/reports')}
                        className="px-4 py-2 border rounded hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium"
                    >
                        Create Report
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateLabReport;
