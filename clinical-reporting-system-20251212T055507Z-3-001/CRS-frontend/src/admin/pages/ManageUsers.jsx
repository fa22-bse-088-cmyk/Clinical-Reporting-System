import React, { useState, useEffect } from 'react';
import UserTable from '../components/UserTable';
import AddUserForm from '../components/AddUserForm';
import { fetchUsers, createUser, deleteUser, updateUser } from '../../services/adminApi';
import '../styles/ManageUsers.css';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null); // Track user being edited
    const [searchTerm, setSearchTerm] = useState(''); // Search query

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        const data = await fetchUsers();
        setUsers(data);
    };

    const handleAddUser = async (newUser) => {
        try {
            const created = await createUser(newUser);
            setUsers([...users, created]);
            alert('User added successfully');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to add user');
        }
    };

    const handleUpdateUser = async (updatedData) => {
        try {
            const updated = await updateUser(editingUser._id || editingUser.id, updatedData);
            setUsers(users.map(u => (u._id === updated._id ? updated : u)));
            alert('User updated successfully');
            setEditingUser(null);
            setShowAddModal(false);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to update user');
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm("Are you sure?")) {
            await deleteUser(id);
            setUsers(users.filter(u => (u._id || u.id) !== id));
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setShowAddModal(true);
    };

    const handleCloseModal = () => {
        setShowAddModal(false);
        setEditingUser(null);
    };

    // Filter users based on search term
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="manage-users-page">
            <div className="header-actions">
                <h1>Manage Staff</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="form-control"
                        style={{ width: '250px' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                        + Add New Staff
                    </button>
                </div>
            </div>

            <UserTable
                users={filteredUsers}
                onDelete={handleDeleteUser}
                onEdit={handleEditUser}
            />

            {showAddModal && (
                <AddUserForm
                    onClose={handleCloseModal}
                    onAdd={editingUser ? handleUpdateUser : handleAddUser}
                    initialData={editingUser}
                />
            )}
        </div>
    );
};

export default ManageUsers;
