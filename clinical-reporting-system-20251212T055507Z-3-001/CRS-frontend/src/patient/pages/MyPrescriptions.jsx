import React, { useEffect, useState } from 'react';
import PrescriptionList from '../components/PrescriptionList';
import { fetchMyPrescriptions } from '../../services/patientApi';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/MyPrescriptions.css';

const MyPrescriptions = () => {
    const { patientUser } = usePatientAuth();
    const [prescriptions, setPrescriptions] = useState([]);

    useEffect(() => {
        if (patientUser?.patientProfileId) {
            fetchMyPrescriptions(patientUser.patientProfileId).then(setPrescriptions);
        }
    }, [patientUser]);

    return (
        <div className="my-prescriptions-page">
            <header className="page-header">
                <h1>My Prescriptions</h1>
            </header>
            <PrescriptionList prescriptions={prescriptions} />
        </div>
    );
};

export default MyPrescriptions;
