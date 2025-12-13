import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLabTest, updateLabTest } from '../../services/labApi';
import './LabTestProcessor.css';

const LabTestProcessor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [test, setTest] = useState(null);
    const [loading, setLoading] = useState(true);

    // Form State
    const [results, setResults] = useState([{ fieldName: '', value: '', unit: '', referenceRange: '', isAbnormal: false }]);
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState('in-progress');

    useEffect(() => {
        const loadTest = async () => {
            try {
                const data = await getLabTest(id);
                setTest(data);
                if (data.results && data.results.length > 0) {
                    setResults(data.results);
                }
                setNotes(data.notes || '');
                setStatus(data.status);
            } catch (error) {
                console.error("Failed to load test", error);
                alert("Failed to load test details");
            } finally {
                setLoading(false);
            }
        };
        loadTest();
    }, [id]);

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

    const handleResultChange = (index, field, value) => {
        const newResults = [...results];
        newResults[index][field] = value;

        // Auto-detect if value is abnormal when value field changes
        if (field === 'value') {
            const referenceRange = newResults[index].referenceRange;
            newResults[index].isAbnormal = isValueAbnormal(value, referenceRange);
        }

        setResults(newResults);
    };

    const addResultField = () => {
        setResults([...results, { fieldName: '', value: '', unit: '', referenceRange: '', isAbnormal: false }]);
    };

    const removeResultField = (index) => {
        const newResults = results.filter((_, i) => i !== index);
        setResults(newResults);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateLabTest(id, {
                results,
                notes,
                status: 'completed' // Force completion on save for this workflow
            });
            alert('Test Results Saved & Completed');
            navigate('/lab');
        } catch (error) {
            console.error("Failed to save results", error);
            alert("Failed to save results");
        }
    };

    if (loading) return <div className="p-6">Loading...</div>;
    if (!test) return <div className="p-6">Test not found</div>;

    return (
        <div className="lab-processor-page">
            <div className="processor-header">
                <h1 className="page-title">Process Lab Test</h1>
                <button onClick={() => navigate('/lab')} className="btn-back">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Dashboard
                </button>
            </div>

            <div className="info-card">
                <div className="info-group">
                    <span className="info-label">Test Name</span>
                    <span className="info-value">{test.testName}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Patient</span>
                    <span className="info-value">{test.patientId?.name || 'Unknown'}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Doctor</span>
                    <span className="info-value">{test.doctorId?.name || 'Unknown'}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Date Requested</span>
                    <span className="info-value">{new Date(test.createdAt).toLocaleDateString()}</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="processor-form">
                <h2 className="section-title">Enter Results</h2>

                <div className="results-container">
                    {results.map((res, index) => (
                        <div key={index} className="result-row">
                            <div className="field-group">
                                <label className="field-label">Parameter</label>
                                <input
                                    className="field-input"
                                    placeholder="e.g. Hemoglobin"
                                    value={res.fieldName}
                                    onChange={e => handleResultChange(index, 'fieldName', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Value</label>
                                <input
                                    className="field-input"
                                    placeholder="Value"
                                    value={res.value}
                                    onChange={e => handleResultChange(index, 'value', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Unit</label>
                                <input
                                    className="field-input"
                                    placeholder="mg/dL"
                                    value={res.unit}
                                    onChange={e => handleResultChange(index, 'unit', e.target.value)}
                                />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Ref Range</label>
                                <input
                                    className="field-input"
                                    placeholder="e.g. 12-16"
                                    value={res.referenceRange}
                                    onChange={e => handleResultChange(index, 'referenceRange', e.target.value)}
                                />
                            </div>
                            <div className="checkbox-wrapper">
                                <label className="field-label" style={{ marginBottom: '0.5rem' }}>Abnormal</label>
                                <input
                                    type="checkbox"
                                    className="field-checkbox"
                                    checked={res.isAbnormal}
                                    onChange={e => handleResultChange(index, 'isAbnormal', e.target.checked)}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => removeResultField(index)}
                                className="btn-remove"
                                title="Remove Parameter"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                    <div>
                        <button
                            type="button"
                            onClick={addResultField}
                            className="btn-add-param"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Parameter
                        </button>
                    </div>
                </div>

                <div className="notes-section">
                    <label className="field-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Notes / Comments</label>
                    <textarea
                        className="notes-input"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Add overall observations..."
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        onClick={() => navigate('/lab')}
                        className="btn-cancel"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-submit"
                    >
                        Complete Test & Publish
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LabTestProcessor;
