import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './TeacherDashboard.css';

const UploadMaterial = () => {
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '', 
    subjectId: '', 
    file: null 
  });
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch subjects on component mount
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoading(true);
        const response = await api.get('/teacher/subjects');
        if (response.data && Array.isArray(response.data)) {
          setSubjects(response.data);
        } else {
          setError('Failed to load subjects: Invalid data format');
        }
      } catch (err) {
        const errorMsg = err.response?.data?.message || 'Failed to load subjects';
        setError(errorMsg);
        console.error('Error fetching subjects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  // Validate file
  const validateAndSetFile = (file) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ];

    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid file type (PDF, DOC, DOCX, PPT, PPTX, TXT, JPG, PNG)');
      return;
    }

    if (file.size > maxSize) {
      setError('File size must be less than 10MB');
      return;
    }

    setFormData(prev => ({ ...prev, file }));
    setError('');
  };

  // Drag and drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.title || !formData.subjectId || !formData.file) {
      return setError('Please fill in all required fields');
    }

    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('subjectId', formData.subjectId);
    formDataToSend.append('file', formData.file);

    try {
      setLoading(true);
      setUploadProgress(0);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      await api.post('/teacher/materials', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setSuccess('Study material uploaded successfully!');
      setFormData({ title: '', description: '', subjectId: '', file: null });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Redirect to materials page after 2 seconds
      setTimeout(() => {
        navigate('/teacher/materials');
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error uploading material';
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  // Get file icon
  const getFileIcon = (filename) => {
    if (!filename) return 'far fa-file text-gray-500';
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf': return 'far fa-file-pdf text-red-500';
      case 'doc':
      case 'docx': return 'far fa-file-word text-blue-500';
      case 'ppt':
      case 'pptx': return 'far fa-file-powerpoint text-orange-500';
      case 'txt': return 'far fa-file-alt text-gray-500';
      case 'jpg':
      case 'jpeg':
      case 'png': return 'far fa-file-image text-purple-500';
      default: return 'far fa-file text-gray-500';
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

  return (
    <div className="upload-material-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/teacher" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>Upload Study Material</h1>
              <p>Share educational content with your students</p>
            </div>
            <div className="header-right">
              <div className="upload-stats">
                <div className="stat-item">
                  <span className="stat-number">{subjects.length}</span>
                  <span className="stat-label">Available Subjects</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error and Success Messages */}
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}
        
        {success && (
          <div className="success-message">
            <i className="fas fa-check-circle"></i> {success}
          </div>
        )}

        {/* Upload Progress */}
        {uploadProgress > 0 && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <span className="progress-text">{uploadProgress}% uploaded</span>
          </div>
        )}

        {/* Upload Form */}
        <div className="upload-form-container">
          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-grid">
              {/* Title Field */}
              <div className="form-group full-width">
                <label className="form-label">
                  Material Title <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter a descriptive title for your material"
                  required
                  disabled={loading}
                />
              </div>

              {/* Subject Selection */}
              <div className="form-group full-width">
                <label className="form-label">
                  Subject <span className="required">*</span>
                </label>
                {loading ? (
                  <div className="loading-select">
                    <div className="loading-spinner"></div>
                    <span>Loading subjects...</span>
                  </div>
                ) : subjects.length > 0 ? (
                  <select
                    name="subjectId"
                    value={formData.subjectId}
                    onChange={handleChange}
                    className="form-select"
                    required
                    disabled={loading}
                  >
                    <option value="">Select a subject</option>
                    {subjects.map(subject => (
                      <option key={subject._id} value={subject._id}>
                        {subject.name} ({subject.code})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="no-subjects">
                    <i className="fas fa-exclamation-triangle"></i>
                    <p>No subjects found. Please contact your administrator to assign you subjects.</p>
                  </div>
                )}
              </div>

              {/* Description Field */}
              <div className="form-group full-width">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="form-textarea"
                  placeholder="Provide a brief description of the material (optional)"
                  disabled={loading}
                />
              </div>

              {/* File Upload */}
              <div className="form-group full-width">
                <label className="form-label">
                  File <span className="required">*</span>
                </label>
                <div 
                  className={`file-upload-area ${dragActive ? 'drag-active' : ''} ${formData.file ? 'has-file' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    className="file-input"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                    disabled={loading}
                  />
                  
                  {formData.file ? (
                    <div className="file-preview">
                      <i className={getFileIcon(formData.file.name)}></i>
                      <div className="file-info">
                        <h4>{formData.file.name}</h4>
                        <p>{formatFileSize(formData.file.size)}</p>
                      </div>
                      <button
                        type="button"
                        className="remove-file"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, file: null }));
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        disabled={loading}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ) : (
                    <div className="upload-prompt">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <h3>Drop your file here or click to browse</h3>
                      <p>Supported formats: PDF, DOC, DOCX, PPT, PPTX, TXT, JPG, PNG (Max 10MB)</p>
                      <button type="button" className="browse-btn" disabled={loading}>
                        Choose File
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <Link to="/teacher/materials" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || !formData.title || !formData.subjectId || !formData.file}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Uploading...
                  </>
                ) : (
                  <>
                    <i className="fas fa-upload"></i>
                    Upload Material
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadMaterial;