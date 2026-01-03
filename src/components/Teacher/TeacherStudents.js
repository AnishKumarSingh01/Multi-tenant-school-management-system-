import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./TeacherDashboard.css";
import "./TeacherComponents.css";

const TeacherStudents = () => {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const { user } = useAuth();

  // Fetch students and subjects on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [studentsRes, subjectsRes] = await Promise.all([
          api.get("/teacher/students"),
          api.get("/teacher/subjects"),
        ]);
        setStudents(studentsRes.data);
        setSubjects(subjectsRes.data);
      } catch (err) {
        setError("Failed to load students data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter and sort students
  const filteredAndSortedStudents = students
    .filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.enrollmentNumber
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
      const matchesSubject =
        !selectedSubject ||
        student.subjects?.some((subject) => subject._id === selectedSubject);
      return matchesSearch && matchesSubject;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "enrollment":
          return (a.enrollmentNumber || "").localeCompare(
            b.enrollmentNumber || ""
          );
        case "email":
          return a.email.localeCompare(b.email);
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="students-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading students...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="students-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/teacher" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>My Students</h1>
              <p>View and manage students enrolled in your subjects</p>
            </div>
            <div className="header-right">
              <div className="students-stats">
                <div className="stat-item">
                  <span className="stat-number">{students.length}</span>
                  <span className="stat-label">Total Students</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        {/* Students Overview */}
        <div className="students-overview-section">
          <div className="overview-stats">
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-users"></i>
              </div>
              <div className="stat-info">
                <h3>{students.length}</h3>
                <p>Total Students</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-book"></i>
              </div>
              <div className="stat-info">
                <h3>{subjects.length}</h3>
                <p>Subjects Teaching</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-user-graduate"></i>
              </div>
              <div className="stat-info">
                <h3>{students.filter((s) => s.isActive).length}</h3>
                <p>Active Students</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search students by name, email, or enrollment number..."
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
                {subjects.map((subject) => (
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
                <option value="name">Name A-Z</option>
                <option value="enrollment">Enrollment Number</option>
                <option value="email">Email</option>
              </select>
            </div>
          </div>
        </div>

        {/* Students Stats */}
        <div className="students-stats-bar">
          <div className="stat-item">
            <span className="stat-number">{students.length}</span>
            <span className="stat-label">Total Students</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {filteredAndSortedStudents.length}
            </span>
            <span className="stat-label">Showing</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {students.filter((s) => s.isActive).length}
            </span>
            <span className="stat-label">Active</span>
          </div>
        </div>

        {/* Students Display */}
        {filteredAndSortedStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-users"></i>
            </div>
            <h3>No students found</h3>
            <p>
              {searchTerm || selectedSubject
                ? "Try adjusting your search or filters"
                : "No students are currently enrolled in your subjects"}
            </p>
          </div>
        ) : (
          <div className="students-container">
            <div className="students-grid">
              {filteredAndSortedStudents.map((student) => (
                <div key={student._id} className="student-card">
                  <div className="student-header">
                    <div className="student-avatar">
                      <i className="fas fa-user"></i>
                    </div>
                    <div className="student-info">
                      <h3 className="student-name">{student.name}</h3>
                      <p className="student-email">{student.email}</p>
                      {student.enrollmentNumber && (
                        <p className="student-enrollment">
                          #{student.enrollmentNumber}
                        </p>
                      )}
                    </div>
                    <div className="student-status">
                      <span
                        className={`status-badge ${
                          student.isActive ? "active" : "inactive"
                        }`}
                      >
                        {student.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="student-content">
                    <div className="student-subjects">
                      <h4>Enrolled Subjects</h4>
                      {student.subjects && student.subjects.length > 0 ? (
                        <div className="subjects-list">
                          {student.subjects.map((subject) => (
                            <span key={subject._id} className="subject-tag">
                              {subject.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="no-subjects">No subjects enrolled</p>
                      )}
                    </div>

                    <div className="student-details">
                      <div className="detail-item">
                        <span className="detail-label">Phone:</span>
                        <span className="detail-value">
                          {student.phone || "Not provided"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Department:</span>
                        <span className="detail-value">
                          {student.department || "Not specified"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Joined:</span>
                        <span className="detail-value">
                          {student.createdAt
                            ? new Date(student.createdAt).toLocaleDateString()
                            : "Unknown"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="student-actions">
                    <button className="btn btn-outline">
                      <i className="fas fa-envelope"></i>
                      Contact
                    </button>
                    <button className="btn btn-primary">
                      <i className="fas fa-eye"></i>
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="quick-actions-section">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/teacher/upload-material" className="action-card">
              <div className="action-icon">
                <i className="fas fa-upload"></i>
              </div>
              <div className="action-content">
                <h3>Upload Material</h3>
                <p>Share study materials with your students</p>
              </div>
            </Link>

            <Link to="/teacher/materials" className="action-card">
              <div className="action-icon">
                <i className="fas fa-folder-open"></i>
              </div>
              <div className="action-content">
                <h3>Manage Materials</h3>
                <p>View and organize your study materials</p>
              </div>
            </Link>

            <Link to="/teacher/subjects" className="action-card">
              <div className="action-icon">
                <i className="fas fa-book"></i>
              </div>
              <div className="action-content">
                <h3>My Subjects</h3>
                <p>View your assigned subjects</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherStudents;
