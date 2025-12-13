import React from 'react';
import '../styles/UserTable.css';

const UserTable = ({ users, onDelete, onEdit, showActions = true }) => {
    return (
        <div className="user-table-container">
            <table className="user-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        {showActions && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user._id || user.id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <span className={`role-badge role-${user.role}`}>
                                    {user.role}
                                </span>
                            </td>
                            {showActions && (
                                <td>
                                    <button
                                        className="btn-icon edit"
                                        onClick={() => onEdit(user)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="btn-icon delete"
                                        onClick={() => onDelete(user._id || user.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    {users.length === 0 && (
                        <tr>
                            <td colSpan="4" style={{ textAlign: 'center' }}>No users found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default UserTable;
