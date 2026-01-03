import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './TeacherDashboard.css';

const StudyMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const { user } = useAuth();

  // Fetch study materials and subjects on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [materialsRes, subjectsRes] = await Promise.all([
          api.get('/teacher/materials'),
          api.get('/teacher/subjects')
        ]);
        setMaterials(materialsRes.data);
        setSubjects(subjectsRes.data);
      } catch (err) {
        setError('Failed to load study materials');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle material deletion
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleteConfirm(id);
      await api.delete(`/teacher/materials/${id}`);
      setMaterials(materials.filter(material => material._id !== id));
      setError('');
    } catch (err) {
      setError('Failed to delete material');
      console.error(err);
    } finally {
      setDeleteConfirm(null);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file icon based on file extension
  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf':
        return 'far fa-file-pdf text-red-500';
      case 'doc':
      case 'docx':
        return 'far fa-file-word text-blue-500';
      case 'xls':
      case 'xlsx':
        return 'far fa-file-excel text-green-500';
      case 'ppt':
      case 'pptx':
        return 'far fa-file-powerpoint text-orange-500';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'far fa-file-image text-purple-500';
      case 'zip':
      case 'rar':
      case '7z':
        return 'far fa-file-archive text-yellow-500';
      default:
        return 'far fa-file text-gray-500';
    }
  };

  // Filter and sort materials
  const filteredAndSortedMaterials = materials
    .filter(material => {
      const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           material.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSubject = !selectedSubject || material.subjectId?._id === selectedSubject;
      return matchesSearch && matchesSubject;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'name':
          return a.title.localeCompare(b.title);
        case 'size':
          return b.fileSize - a.fileSize;
        default:
          return 0;
      }
    });

  if (loading && materials.length === 0) {
    return (
      <div className="materials-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading study materials...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="materials-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/teacher" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>Study Materials</h1>
              <p>Manage and organize your educational content</p>
            </div>
            <div className="header-right">
              <Link to="/teacher/upload-material" className="btn btn-primary">
                <i className="fas fa-plus"></i>
                Upload New Material
              </Link>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        {/* Filters and Search */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="filter-group">
              <label>Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="filter-select"
              >
                <option value="">All Subjects</option>
                {subjects.map(subject => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
                <option value="size">File Size</option>
              </select>
            </div>
            
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <i className="fas fa-th"></i>
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                <i className="fas fa-list"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Materials Stats */}
        <div className="materials-stats-bar">
          <div className="stat-item">
            <span className="stat-number">{materials.length}</span>
            <span className="stat-label">Total Materials</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{filteredAndSortedMaterials.length}</span>
            <span className="stat-label">Showing</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {materials.reduce((total, material) => total + material.fileSize, 0) > 0 
                ? formatFileSize(materials.reduce((total, material) => total + material.fileSize, 0))
                : '0 Bytes'
              }
            </span>
            <span className="stat-label">Total Size</span>
          </div>
        </div>

        {/* Materials Display */}
        {filteredAndSortedMaterials.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-folder-open"></i>
            </div>
            <h3>No materials found</h3>
            <p>
              {searchTerm || selectedSubject 
                ? 'Try adjusting your search or filters'
                : 'Start by uploading your first study material'
              }
            </p>
            {!searchTerm && !selectedSubject && (
              <Link to="/teacher/upload-material" className="btn btn-primary">
                <i className="fas fa-upload"></i>
                Upload Your First Material
              </Link>
            )}
          </div>
        ) : (
          <div className={`materials-container ${viewMode}`}>
            {viewMode === 'grid' ? (
              <div className="materials-grid">
                {filteredAndSortedMaterials.map((material) => (
                  <div key={material._id} className="material-card">
                    <div className="material-header">
                      <i className={`${getFileIcon(material.fileName)} file-icon`}></i>
                      <div className="material-meta">
                        <span className="material-subject">{material.subjectId?.name || 'No subject'}</span>
                        <span className="material-date">
                          {new Date(material.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="material-content">
                      <h4 className="material-title">{material.title}</h4>
                      {material.description && (
                        <p className="material-description">{material.description}</p>
                      )}
                      <div className="material-details">
                        <span className="file-size">{formatFileSize(material.fileSize)}</span>
                        <span className="file-type">{material.fileName.split('.').pop().toUpperCase()}</span>
                      </div>
                    </div>
                    <div className="material-actions">
                      <a
                        href={`${process.env.REACT_APP_API_URL}${material.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline"
                        download
                        title="Download"
                      >
                        <i className="fas fa-download"></i>
                        Download
                      </a>
                      <button
                        onClick={() => handleDelete(material._id)}
                        className="btn btn-sm btn-danger"
                        disabled={deleteConfirm === material._id}
                        title="Delete"
                      >
                        {deleteConfirm === material._id ? (
                          <i className="fas fa-spinner fa-spin"></i>
                        ) : (
                          <i className="fas fa-trash"></i>
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="materials-list">
                {filteredAndSortedMaterials.map((material) => (
                  <div key={material._id} className="material-list-item">
                    <div className="material-info">
                      <i className={`${getFileIcon(material.fileName)} file-icon`}></i>
                      <div className="material-details">
                        <h4 className="material-title">{material.title}</h4>
                        <div className="material-meta">
                          <span className="subject">{material.subjectId?.name || 'No subject'}</span>
                          <span className="size">{formatFileSize(material.fileSize)}</span>
                          <span className="date">
                            {new Date(material.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {material.description && (
                          <p className="material-description">{material.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="material-actions">
                      <a
                        href={`${process.env.REACT_APP_API_URL}${material.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline"
                        download
                        title="Download"
                      >
                        <i className="fas fa-download"></i>
                        Download
                      </a>
                      <button
                        onClick={() => handleDelete(material._id)}
                        className="btn btn-sm btn-danger"
                        disabled={deleteConfirm === material._id}
                        title="Delete"
                      >
                        {deleteConfirm === material._id ? (
                          <i className="fas fa-spinner fa-spin"></i>
                        ) : (
                          <i className="fas fa-trash"></i>
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyMaterials;
