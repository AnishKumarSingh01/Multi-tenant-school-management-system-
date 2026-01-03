import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './TeacherDashboard.css';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    subjects: 0,
    materials: 0,
    students: 0,
    recentMaterials: [],
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [dashboardRes, materialsRes] = await Promise.all([
          api.get('/teacher/dashboard'),
          api.get('/teacher/materials?limit=5')
        ]);
        
        setStats({
          ...dashboardRes.data,
          recentMaterials: materialsRes.data || []
        });
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Format date to relative time
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Get file icon based on file extension
  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf': return 'far fa-file-pdf text-red-500';
      case 'doc':
      case 'docx': return 'far fa-file-word text-blue-500';
      case 'xls':
      case 'xlsx': return 'far fa-file-excel text-green-500';
      case 'ppt':
      case 'pptx': return 'far fa-file-powerpoint text-orange-500';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'far fa-file-image text-purple-500';
      default: return 'far fa-file text-gray-500';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="teacher-dashboard">
      {/* Enhanced Header */}
      <header className="teacher-header">
        <div className="teacher-header-content">
          <div className="header-main">
            <div className="welcome-section">
              <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
              <p>Here's what's happening with your classes today</p>
              <div className="quick-stats">
                <span className="stat-badge">
                  <i className="fas fa-book"></i> {stats.subjects} Subjects
                </span>
                <span className="stat-badge">
                  <i className="fas fa-users"></i> {stats.students} Students
                </span>
                <span className="stat-badge">
                  <i className="fas fa-file"></i> {stats.materials} Materials
                </span>
              </div>
            </div>
            <div className="header-actions">
              <div className="user-profile">
                <div className="avatar">
                  <i className="fas fa-user"></i>
                </div>
                <div className="user-info">
                  <span style={{color: 'white'}} className="user-name">{user?.name}</span>
                  <span style={{color: 'white'}} className="user-role">Teacher</span>
                </div>
              </div>
              <button 
                className="btn btn-logout"
                onClick={handleLogout}
                title="Logout"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container">
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="dashboard-tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fas fa-chart-line"></i>
            Overview
          </button>
          <button 
            className={`tab ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            <i className="fas fa-file-alt"></i>
            Materials
          </button>
          <button 
            className={`tab ${activeTab === 'subjects' ? 'active' : ''}`}
            onClick={() => setActiveTab('subjects')}
          >
            <i className="fas fa-book"></i>
            Subjects
          </button>
          {/* <button 
            className={`tab ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <i className="fas fa-users"></i>
            Students
          </button> */}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Enhanced Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-icon">
                  <i className="fas fa-book-open"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.subjects || 0}</h3>
                  <p>Subjects Teaching</p>
                  <span className="stat-trend positive">
                    <i className="fas fa-arrow-up"></i> Active
                  </span>
                </div>
              </div>

              <div className="stat-card success">
                <div className="stat-icon">
                  <i className="fas fa-file-upload"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.materials || 0}</h3>
                  <p>Materials Uploaded</p>
                  <span className="stat-trend positive">
                    <i className="fas fa-arrow-up"></i> This month
                  </span>
                </div>
              </div>

              <div className="stat-card info">
                <div className="stat-icon">
                  <i className="fas fa-users"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.students || 0}</h3>
                  <p>Total Students</p>
                  <span className="stat-trend positive">
                    <i className="fas fa-arrow-up"></i> Enrolled
                  </span>
                </div>
              </div>

              <div className="stat-card warning">
                <div className="stat-icon">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.recentMaterials.length}</h3>
                  <p>Recent Uploads</p>
                  <span className="stat-trend neutral">
                    <i className="fas fa-minus"></i> Last 7 days
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="quick-actions-grid">
              <Link to="/teacher/upload-material" className="action-card primary">
                <div className="action-icon">
                  <i className="fas fa-upload"></i>
                </div>
                <div className="action-content">
                  <h3>Upload Material</h3>
                  <p>Share new study materials with your students</p>
                  <span className="action-hint">Quick upload</span>
                </div>
              </Link>

              <Link to="/teacher/materials" className="action-card success">
                <div className="action-icon">
                  <i className="fas fa-folder-open"></i>
                </div>
                <div className="action-content">
                  <h3>Manage Materials</h3>
                  <p>View, edit, and organize your study materials</p>
                  <span className="action-hint">Library</span>
                </div>
              </Link>

              {/* <Link to="/teacher/subjects" className="action-card info">
                <div className="action-icon">
                  <i className="fas fa-book"></i>
                </div>
                <div className="action-content">
                  <h3>My Subjects</h3>
                  <p>View and manage your assigned subjects</p>
                  <span className="action-hint">Curriculum</span>
                </div>
              </Link> */}

              {/* <Link to="/teacher/students" className="action-card warning">
                <div className="action-icon">
                  <i className="fas fa-user-graduate"></i>
                </div>
                <div className="action-content">
                  <h3>My Students</h3>
                  <p>View and manage your student roster</p>
                  <span className="action-hint">Class list</span>
                </div>
              </Link> */}
            </div>

            {/* Recent Materials Section */}
            <div className="content-section">
              <div className="section-header">
                <h2>Recent Study Materials</h2>
                <Link to="/teacher/materials" className="view-all-link">
                  View all materials
                </Link>
              </div>
              
              {stats.recentMaterials.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-folder-open"></i>
                  </div>
                  <h3>No materials uploaded yet</h3>
                  <p>Start sharing study materials with your students</p>
                  <Link to="/teacher/upload-material" className="btn btn-primary">
                    <i className="fas fa-upload"></i>
                    Upload Your First Material
                  </Link>
                </div>
              ) : (
                <div className="materials-grid">
                  {stats.recentMaterials.map((material) => (
                    <div key={material._id} className="material-card">
                      <div className="material-header">
                        <i className={`${getFileIcon(material.fileName)} file-icon`}></i>
                        <div className="material-meta">
                          <span className="material-subject">{material.subjectId?.name || 'No subject'}</span>
                          <span className="material-date">{formatDate(material.createdAt)}</span>
                        </div>
                      </div>
                      <div className="material-content">
                        <h4 className="material-title">{material.title}</h4>
                        {material.description && (
                          <p className="material-description">{material.description}</p>
                        )}
                      </div>
                      <div className="material-actions">
                        <a
                          href={`${process.env.REACT_APP_API_URL}${material.filePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline"
                          download
                        >
                          <i className="fas fa-download"></i>
                          Download
                        </a>
                        <Link to={`/teacher/materials/edit/${material._id}`} className="btn btn-sm btn-secondary">
                          <i className="fas fa-edit"></i>
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity Feed */}
            {/* <div className="content-section">
              <div className="section-header">
                <h2>Recent Activity</h2>
              </div>
              <div className="activity-feed">
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-upload text-green-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>Uploaded new study material</p>
                    <span className="activity-time">2 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-users text-blue-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>New students enrolled in your subject</p>
                    <span className="activity-time">1 day ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-book text-purple-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>Subject assignment updated</p>
                    <span className="activity-time">3 days ago</span>
                  </div>
                </div>
              </div>
            </div> */}
          </>
        )}

        {/* Materials Tab */}
        {activeTab === 'materials' && (
          <div className="content-section">
            <div className="section-header">
              <h2>Study Materials</h2>
              <Link to="/teacher/upload-material" className="btn btn-primary">
                <i className="fas fa-plus"></i>
                Upload New Material
              </Link>
            </div>
            <div className="materials-overview">
              <div className="materials-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.materials}</span>
                  <span className="stat-label">Total Materials</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{stats.recentMaterials.length}</span>
                  <span className="stat-label">This Month</span>
                </div>
              </div>
              <Link to="/teacher/materials" className="btn btn-outline">
                View All Materials
              </Link>
            </div>
          </div>
        )}

        {/* Subjects Tab */}
        {activeTab === 'subjects' && (
          <div className="content-section">
            <div className="section-header">
              <h2>My Subjects</h2>
            </div>
            <div className="subjects-overview">
              <div className="subjects-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.subjects}</span>
                  <span className="stat-label">Assigned Subjects</span>
                </div>
              </div>
              <Link to="/teacher/subjects" className="btn btn-outline">
                Manage Subjects
              </Link>
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="content-section">
            <div className="section-header">
              <h2>My Students</h2>
            </div>
            <div className="students-overview">
              <div className="students-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.students}</span>
                  <span className="stat-label">Total Students</span>
                </div>
              </div>
              <Link to="/teacher/students" className="btn btn-outline">
                View Student List
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;