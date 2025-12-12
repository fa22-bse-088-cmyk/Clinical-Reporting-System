import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLabTest, updateLabTest } from '../../services/labApi';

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

    const handleResultChange = (index, field, value) => {
        const newResults = [...results];
        newResults[index][field] = value;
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
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Process Lab Test</h1>
                <button onClick={() => navigate('/lab')} className="text-gray-600 hover:text-gray-800">
                    &larr; Back to Dashboard
                </button>
            </div>

            <div className="bg-white p-6 rounded shadow mb-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-500">Test Name</p>
                        <p className="font-bold text-lg">{test.testName}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Patient</p>
                        <p className="font-bold text-lg">{test.patientId?.name || 'Unknown'}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Doctor</p>
                        <p className="font-bold">{test.doctorId?.name || 'Unknown'}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Date Requested</p>
                        <p className="font-bold">{new Date(test.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow">
                <h2 className="text-lg font-bold mb-4">Enter Results</h2>

                <div className="space-y-4 mb-6">
                    {results.map((res, index) => (
                        <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded">
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Parameter</label>
                                <input
                                    className="w-full border p-1 rounded"
                                    placeholder="e.g. Hemoglobin"
                                    value={res.fieldName}
                                    onChange={e => handleResultChange(index, 'fieldName', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Value</label>
                                <input
                                    className="w-full border p-1 rounded"
                                    placeholder="Value"
                                    value={res.value}
                                    onChange={e => handleResultChange(index, 'value', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="w-24">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Unit</label>
                                <input
                                    className="w-full border p-1 rounded"
                                    placeholder="mg/dL"
                                    value={res.unit}
                                    onChange={e => handleResultChange(index, 'unit', e.target.value)}
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Ref Range</label>
                                <input
                                    className="w-full border p-1 rounded"
                                    placeholder="e.g. 12-16"
                                    value={res.referenceRange}
                                    onChange={e => handleResultChange(index, 'referenceRange', e.target.value)}
                                />
                            </div>
                            <div className="w-20 flex flex-col items-center">
                                <label className="block text-xs font-medium text-gray-500 mb-2">Abnormal</label>
                                <input
                                    type="checkbox"
                                    className="h-5 w-5"
                                    checked={res.isAbnormal}
                                    onChange={e => handleResultChange(index, 'isAbnormal', e.target.checked)}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => removeResultField(index)}
                                className="mt-6 text-red-500 hover:text-red-700 font-bold px-2"
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={addResultField}
                        className="text-blue-600 hover:underline text-sm font-medium"
                    >
                        + Add Parameter
                    </button>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium mb-1">Notes / Comments</label>
                    <textarea
                        className="w-full border p-2 rounded h-24"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Add overall observations..."
                    />
                </div>

                <div className="border-t pt-4 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/lab')}
                        className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium"
                    >
                        Complete Test & Publish
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LabTestProcessor;
