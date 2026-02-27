// Users.jsx - Complete Updated Code with Add User API
import React, { useState, useEffect } from 'react';
import { 
  FiUsers, 
  FiUserCheck, 
  FiClock,
  FiUserPlus,
  FiSearch,
  FiFilter,
  FiEdit2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiMoreVertical,
  FiCheckCircle,
  FiX,
  FiSave,
  FiRefreshCw
} from 'react-icons/fi';
import { MdOutlineVerified } from 'react-icons/md';
import './Users.css';
import axios from '../api/axiosinstance';

const Users = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const statuses = ['All Status', 'Active', 'Inactive'];
  const rowsOptions = [10, 25, 50, 100];

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setRefreshing(true);
      
      // Get admin token from storage
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      if (!token) {
        setError('Admin authentication required. Please log in.');
        setUsers(fallbackUsers);
        setRefreshing(false);
        setLoading(false);
        return;
      }

      console.log('Fetching users from API...');
      
      const response = await axios.get('/admin/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Users API Response:', response.data);

      if (response.data && response.data.users) {
        // Map API response to your user structure
        const mappedUsers = response.data.users.map((user, index) => ({
          id: user.id || `#USR-${String(index + 1).padStart(3, '0')}`,
          name: user.name || user.fullName || 'User',
          email: user.email || 'user@example.com',
          phone: user.phone || '+91 98765 43210',
          status: user.status || 'Active',
          joined: user.joinedAt || user.createdAt || '2024-01-15',
          location: user.location || 'India',
          avatar: getInitials(user.name || user.fullName || 'User'),
          verified: user.verified || false
        }));
        
        setUsers(mappedUsers);
        setError(null);
      } else if (Array.isArray(response.data)) {
        // If API returns array directly
        const mappedUsers = response.data.map((user, index) => ({
          id: user.id || `#USR-${String(index + 1).padStart(3, '0')}`,
          name: user.name || user.fullName || 'User',
          email: user.email || 'user@example.com',
          phone: user.phone || '+91 98765 43210',
          status: user.status || 'Active',
          joined: user.joinedAt || user.createdAt || '2024-01-15',
          location: user.location || 'India',
          avatar: getInitials(user.name || user.fullName || 'User'),
          verified: user.verified || false
        }));
        
        setUsers(mappedUsers);
        setError(null);
      } else {
        // If API returns no data, use fallback
        setUsers(fallbackUsers);
        setError('Using demo data - API returned no users');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      
      if (err.response) {
        if (err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else if (err.response.status === 403) {
          setError('You do not have permission to view users.');
        } else {
          setError(`API Error: ${err.response.status} - ${err.response.statusText}`);
        }
      } else if (err.request) {
        setError('Network error. Please check your connection.');
      } else {
        setError('Failed to load users. Using demo data.');
      }
      
      // Fallback to demo data
      setUsers(fallbackUsers);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return 'U';
    const nameParts = name.split(' ');
    return nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
  };

  // Fallback users data
  const fallbackUsers = [
    {
      id: '#USR-001',
      name: 'Rajesh Kumar',
      email: 'rajesh.k@example.com',
      phone: '+91 98765 43210',
      status: 'Active',
      joined: '2024-01-15',
      location: 'Mumbai, India',
      avatar: 'RK',
      verified: true
    },
    {
      id: '#USR-002',
      name: 'Priya Sharma',
      email: 'priya.s@example.com',
      phone: '+91 98765 43211',
      status: 'Active',
      joined: '2024-02-10',
      location: 'Delhi, India',
      avatar: 'PS',
      verified: true
    },
    {
      id: '#USR-003',
      name: 'Amit Patel',
      email: 'amit.p@example.com',
      phone: '+91 98765 43212',
      status: 'Active',
      joined: '2023-11-05',
      location: 'Ahmedabad, India',
      avatar: 'AP',
      verified: true
    },
    {
      id: '#USR-004',
      name: 'Neha Gupta',
      email: 'neha.g@example.com',
      phone: '+91 98765 43213',
      status: 'Inactive',
      joined: '2024-01-20',
      location: 'Bangalore, India',
      avatar: 'NG',
      verified: false
    },
    {
      id: '#USR-005',
      name: 'Vikram Singh',
      email: 'vikram.s@example.com',
      phone: '+91 98765 43214',
      status: 'Active',
      joined: '2023-09-12',
      location: 'Jaipur, India',
      avatar: 'VS',
      verified: true
    }
  ];

  // Load users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + rowsPerPage);

  // Stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'Active').length;
  const inactiveUsers = users.filter(u => u.status === 'Inactive').length;

  // Handle select all
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedUsers(paginatedUsers.map(u => u.id));
    } else {
      setSelectedUsers([]);
    }
  };

  // Handle select single
  const handleSelectUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  // Open add modal
  const openAddModal = () => {
    setModalMode('add');
    setCurrentUser(null);
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (user) => {
    setModalMode('edit');
    setCurrentUser(user);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setModalMode('');
    setCurrentUser(null);
  };

  // Add user to API
  const addUserToAPI = async (userData) => {
    const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Prepare data for API
    const apiData = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      status: userData.status,
      location: userData.location,
      verified: userData.verified,
      // Add any other fields your API expects
    };

    console.log('Sending to API:', apiData);

    const response = await axios.post('/admin/users', apiData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  };

  // Update user in API
  const updateUserInAPI = async (userId, userData) => {
    const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const apiData = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      status: userData.status,
      location: userData.location,
      verified: userData.verified,
    };

    const response = await axios.put(`/admin/users/${userId}`, apiData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  };

  // Save user (add or edit)
  const saveUser = async (userData) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      if (!token) {
        // Demo mode - no token
        if (modalMode === 'add') {
          const newId = `#USR-${String(users.length + 1).padStart(3, '0')}`;
          const nameParts = userData.name.split(' ');
          const initials = nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
          
          const newUser = {
            ...userData,
            id: newId,
            avatar: initials,
            joined: new Date().toISOString().split('T')[0]
          };
          setUsers([...users, newUser]);
          alert('User added');
        } else {
          const updatedUsers = users.map(u => 
            u.id === userData.id ? { ...u, ...userData } : u
          );
          setUsers(updatedUsers);
          alert('User updated');
        }
        closeModal();
        return;
      }

      if (modalMode === 'add') {
        // Add user via API
        const response = await addUserToAPI(userData);
        console.log('Add user response:', response);
        
        // Refresh users list to get the new user with ID from API
        await fetchUsers();
        alert('User added successfully!');
      } else {
        // Update user via API
        const response = await updateUserInAPI(userData.id, userData);
        console.log('Update user response:', response);
        
        // Refresh users list
        await fetchUsers();
        alert('User updated successfully!');
      }
      closeModal();
    } catch (err) {
      console.error('Error saving user:', err);
      
      // Error handling with more details
      if (err.response) {
        if (err.response.status === 401) {
          alert('Authentication failed. Please log in again.');
        } else if (err.response.status === 400) {
          alert(`Validation error: ${err.response.data.message || 'Invalid data'}`);
        } else {
          alert(`API Error: ${err.response.status} - ${err.response.statusText}`);
        }
      } else if (err.request) {
        alert('Network error. Please check your connection.');
      } else {
        alert(err.message || 'Failed to save user');
      }
      
      // Fallback - update locally
      if (modalMode === 'add') {
        const newId = `#USR-${String(users.length + 1).padStart(3, '0')}`;
        const nameParts = userData.name.split(' ');
        const initials = nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
        
        const newUser = {
          ...userData,
          id: newId,
          avatar: initials,
          joined: new Date().toISOString().split('T')[0]
        };
        setUsers([...users, newUser]);
        alert('User added locally (API failed)');
      } else {
        const updatedUsers = users.map(u => 
          u.id === userData.id ? { ...u, ...userData } : u
        );
        setUsers(updatedUsers);
        alert('User updated locally (API failed)');
      }
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  // Delete user
  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      if (!token) {
        // Demo mode - delete locally
        const updatedUsers = users.filter(u => u.id !== userId);
        setUsers(updatedUsers);
        alert('User deleted');
        return;
      }
      
      await axios.delete(`/admin/users/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Refresh users list
      await fetchUsers();
      alert('User deleted successfully!');
    } catch (err) {
      console.error('Error deleting user:', err);
      
      if (err.response?.status === 401) {
        alert('Authentication failed. Please log in again.');
      } else {
        // Fallback - delete locally
        const updatedUsers = users.filter(u => u.id !== userId);
        setUsers(updatedUsers);
        alert('User deleted locally (API failed)');
      }
    }
  };

  // Get status badge class
  const getStatusClass = (status) => {
    switch(status) {
      case 'Active': return 'active';
      case 'Inactive': return 'inactive';
      default: return '';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="users-dashboard">
        <div className="users-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading users from API...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="users-dashboard">
      <div className="users-content">
        {/* Header */}
        <div className="users-header">
          <div className="users-title-section">
            <h1 className="users-title">USER MANAGEMENT</h1>
            <span className="users-count">{filteredUsers.length} Users Found</span>
            {error && <span className="error-message">{error}</span>}
          </div>
          <div className="header-actions">
            <button 
              className="refresh-btn" 
              onClick={fetchUsers} 
              disabled={refreshing}
            >
              <FiRefreshCw className={refreshing ? 'spinning' : ''} /> Refresh
            </button>
            <button className="add-user-btn" onClick={openAddModal}>
              <FiUserPlus /> Add User
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <FiUsers size={24} />
            </div>
            <div className="stat-info">
              <p>Total Users</p>
              <h3>{totalUsers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <FiUserCheck size={24} />
            </div>
            <div className="stat-info">
              <p>Active Users</p>
              <h3>{activeUsers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">
              <FiClock size={24} />
            </div>
            <div className="stat-info">
              <p>Inactive</p>
              <h3>{inactiveUsers}</h3>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="search-filter-bar">
          <div className="search-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              {statuses.map(status => (
                <option key={status} value={status === 'All Status' ? 'all' : status.toLowerCase()}>
                  {status}
                </option>
              ))}
            </select>

            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <FiUsers />
              </button>
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <FiUserCheck />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="bulk-actions">
            <span>{selectedUsers.length} users selected</span>
            <div className="bulk-buttons">
              <button className="bulk-btn delete">Delete Selected</button>
              <button className="bulk-btn">Update Status</button>
            </div>
          </div>
        )}

        {/* Users Table View */}
        {viewMode === 'table' ? (
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ width: '5%' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                    />
                  </th>
                  <th style={{ width: '30%' }}>USER</th>
                  <th style={{ width: '35%' }}>CONTACT</th>
                  <th style={{ width: '10%' }}>STATUS</th>
                  <th style={{ width: '10%' }}>JOINED</th>
                  <th style={{ width: '10%' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <input 
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                      />
                    </td>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.avatar}
                          {user.verified && <MdOutlineVerified className="verified-badge" />}
                        </div>
                        <div className="user-details">
                          <div className="user-name">
                            <strong>{user.name}</strong>
                          </div>
                          <div className="user-id">{user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-info">
                        <div className="contact-item">
                          <FiMail className="contact-icon" /> {user.email}
                        </div>
                        <div className="contact-item">
                          <FiPhone className="contact-icon" /> {user.phone}
                        </div>
                        <div className="contact-item">
                          <FiMapPin className="contact-icon" /> {user.location}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(user.status)}`}>
                        {user.status === 'Active' && <FiCheckCircle />}
                        {user.status === 'Inactive' && <FiClock />}
                        {user.status}
                      </span>
                    </td>
                    <td>
                      <div className="date-info">
                        <FiCalendar className="date-icon" />
                        <span>{new Date(user.joined).toLocaleDateString('en-IN')}</span>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn edit" onClick={() => openEditModal(user)} title="Edit User">
                          <FiEdit2 />
                        </button>
                        <button className="action-btn delete" onClick={() => deleteUser(user.id)} title="Delete User">
                          <FiX />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUsers.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>No Users Found</h3>
                <p>Try adjusting your search or filter to find what you're looking for.</p>
              </div>
            )}
          </div>
        ) : (
          // Grid View
          <div className="users-grid">
            {paginatedUsers.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-card-header">
                  <input 
                    type="checkbox"
                    className="user-checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => handleSelectUser(user.id)}
                  />
                </div>
                
                <div className="user-card-avatar">
                  <div className="avatar-large">
                    {user.avatar}
                    {user.verified && <MdOutlineVerified className="verified-badge-large" />}
                  </div>
                  <h3 className="user-card-name">{user.name}</h3>
                  <p className="user-card-id">{user.id}</p>
                </div>

                <div className="user-card-info">
                  <div className="info-row">
                    <FiMail className="info-icon" />
                    <span>{user.email}</span>
                  </div>
                  <div className="info-row">
                    <FiPhone className="info-icon" />
                    <span>{user.phone}</span>
                  </div>
                  <div className="info-row">
                    <FiMapPin className="info-icon" />
                    <span>{user.location}</span>
                  </div>
                  <div className="info-row">
                    <FiCalendar className="info-icon" />
                    <span>Joined: {new Date(user.joined).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>

                <div className="user-card-stats">
                  <div className="stat-item">
                    <span className={`status-badge ${getStatusClass(user.status)}`}>
                      {user.status}
                    </span>
                  </div>
                </div>

                <div className="user-card-actions">
                  <button className="card-action-btn edit" onClick={() => openEditModal(user)}>
                    <FiEdit2 /> Edit
                  </button>
                  <button className="card-action-btn delete" onClick={() => deleteUser(user.id)}>
                    <FiX /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="table-footer">
          <div className="rows-selector">
            <span>Rows per page:</span>
            <select 
              value={rowsPerPage} 
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rows-dropdown"
            >
              {rowsOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="pagination-info">
            Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredUsers.length)} of {filteredUsers.length}
          </div>

          <div className="pagination-controls">
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              ←
            </button>
            <span className="page-indicator">{currentPage} / {totalPages || 1}</span>
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* User Modal - Add/Edit */}
      {showModal && (
        <UserModal 
          mode={modalMode}
          user={currentUser}
          onClose={closeModal}
          onSave={saveUser}
          saving={saving}
        />
      )}
    </div>
  );
};

// User Modal Component
const UserModal = ({ mode, user, onClose, onSave, saving }) => {
  const [formData, setFormData] = useState({
    id: user?.id || '',
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    status: user?.status || 'Active',
    location: user?.location || '',
    verified: user?.verified || false
  });
  
  const statuses = ['Active', 'Inactive'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim()) {
      alert('Name is required');
      return;
    }
    if (!formData.email.trim()) {
      alert('Email is required');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Phone is required');
      return;
    }
    
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'add' ? 'Add New User' : 'Edit User'}</h2>
          <button className="modal-close" onClick={onClose} disabled={saving}>
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {mode === 'edit' && (
              <div className="form-group">
                <label>User ID</label>
                <input
                  type="text"
                  value={formData.id}
                  disabled
                  className="disabled-input"
                />
              </div>
            )}

            <div className="form-group">
              <label>Full Name <span className="required">*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter full name"
                disabled={saving}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email <span className="required">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="user@example.com"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label>Phone <span className="required">*</span></label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status <span className="required">*</span></label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  disabled={saving}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, Country"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="verified"
                  checked={formData.verified}
                  onChange={handleChange}
                  disabled={saving}
                />
                Verified User
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              <FiSave /> {saving ? 'Saving...' : (mode === 'add' ? 'Add User' : 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Users;