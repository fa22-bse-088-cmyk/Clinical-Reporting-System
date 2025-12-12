// Shim to preserve the original import path while using the real API-backed
// auth context that lives in ../contexts/AuthContext.
export { AuthProvider, useAuth } from '../contexts/AuthContext';
