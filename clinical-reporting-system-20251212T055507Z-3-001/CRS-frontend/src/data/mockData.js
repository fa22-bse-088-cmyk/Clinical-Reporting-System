export const USERS = [
    { id: 1, name: 'Admin User', email: 'admin@crs.com', role: 'admin', password: 'password' },
    { id: 2, name: 'Dr. Smith', email: 'doctor@crs.com', role: 'doctor', specialization: 'Cardiology', password: 'password' },
    { id: 3, name: 'Dr. Jones', email: 'jones@crs.com', role: 'doctor', specialization: 'Dermatology', password: 'password' },
    { id: 4, name: 'Receptionist Sarah', email: 'reception@crs.com', role: 'receptionist', password: 'password' },
    { id: 5, name: 'Lab Tech Mike', email: 'lab@crs.com', role: 'lab_staff', password: 'password' },
    { id: 6, name: 'John Doe', email: 'patient@crs.com', role: 'patient', dob: '1990-01-01', gender: 'Male', password: 'password', patientId: 101 },
];

export const PATIENTS = [
    { id: 101, name: 'John Doe', age: 34, gender: 'Male', contact: '123-456-7890', history: [] },
    { id: 102, name: 'Jane Roe', age: 28, gender: 'Female', contact: '987-654-3210', history: [] },
];

export const APPOINTMENTS = [
    { id: 501, patientId: 101, doctorId: 2, date: '2025-12-15', time: '10:00', status: 'confirmed', reason: 'Regular Checkup' },
    { id: 502, patientId: 102, doctorId: 3, date: '2025-12-16', time: '14:00', status: 'pending', reason: 'Skin Rash' },
];

export const MEDICAL_HISTORY = [
    { id: 1, patientId: 101, date: '2025-01-10', diagnosis: 'Hypertension', prescription: 'Lisinopril 10mg' },
];

export const LAB_TESTS = [
    { id: 801, patientId: 101, doctorId: 2, testName: 'Blood Test', status: 'completed', reportUrl: '/dummy-report.pdf', notes: 'Normal' },
    { id: 802, patientId: 102, doctorId: 3, testName: 'Skin Biopsy', status: 'processing', reportUrl: null, notes: 'Awaiting results' },
];

export const PRESCRIPTIONS = [
    { id: 901, patientId: 101, doctorId: 2, date: '2025-12-10', medication: 'Amoxicillin 500mg', instructions: 'Twice a day' }
];
