import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./StudentDashboard.css";

const ViewSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await api.get("/student/subjects");
      setSubjects(response.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      setError("Error fetching subjects");
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedSubjects = subjects
    .filter(
      (subject) =>
        subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subject.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subject.teacherId?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "code":
          return a.code.localeCompare(b.code);
        case "teacher":
          return (a.teacherId?.name || "").localeCompare(
            b.teacherId?.name || ""
          );
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading subjects...</p>
      </div>
    );
  }

  return (
    <div className="subjects-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/student" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>My Subjects</h1>
              <p>View your enrolled subjects and course information</p>
            </div>
            <div className="header-right">
              <div className="subjects-stats">
                <div className="stat-item">
                  <span className="stat-number">{subjects.length}</span>
                  <span className="stat-label">Enrolled Subjects</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">
                    {subjects.filter((subject) => subject.teacherId).length}
                  </span>
                  <span className="stat-label">With Teachers</span>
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

        {/* Filters and Search */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search subjects by name, code, or teacher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="name">Subject Name</option>
                <option value="code">Subject Code</option>
                <option value="teacher">Teacher Name</option>
              </select>
            </div>
          </div>
        </div>

        {/* Subjects Grid */}
        {filteredAndSortedSubjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <h3>No subjects found</h3>
            <p>
              {searchTerm
                ? "Try adjusting your search terms"
                : "You are not enrolled in any subjects yet"}
            </p>
          </div>
        ) : (
          <div className="subjects-grid">
            {filteredAndSortedSubjects.map((subject) => (
              <div key={subject._id} className="subject-card">
                <div className="subject-header">
                  <div className="subject-icon">
                    <i className="fas fa-book"></i>
                  </div>
                  <div className="subject-code">
                    <span className="code-badge">{subject.code}</span>
                  </div>
                </div>

                <div className="subject-content">
                  <h4 className="subject-title">{subject.name}</h4>

                  {subject.description && (
                    <p className="subject-description">{subject.description}</p>
                  )}

                  <div className="subject-details">
                    {subject.teacherId && (
                      <div className="detail-item">
                        <i className="fas fa-user-tie"></i>
                        <span>Teacher: {subject.teacherId.name}</span>
                      </div>
                    )}

                    {subject.credits && (
                      <div className="detail-item">
                        <i className="fas fa-star"></i>
                        <span>{subject.credits} Credits</span>
                      </div>
                    )}

                    {subject.semester && (
                      <div className="detail-item">
                        <i className="fas fa-calendar-alt"></i>
                        <span>Semester {subject.semester}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="subject-actions">
                  <Link
                    to={`/student/materials?subject=${subject._id}`}
                    className="btn btn-sm btn-outline"
                  >
                    <i className="fas fa-download"></i>
                    View Materials
                  </Link>

                  <Link
                    to={`/student/exams?subject=${subject._id}`}
                    className="btn btn-sm btn-outline"
                  >
                    <i className="fas fa-calendar-alt"></i>
                    View Exams
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Subject Summary */}
        {subjects.length > 0 && (
          <div className="content-section">
            <div className="section-header">
              <h2>Subject Summary</h2>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <div className="summary-icon">
                  <i className="fas fa-book-open"></i>
                </div>
                <div className="summary-content">
                  <h3>{subjects.length}</h3>
                  <p>Total Subjects</p>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon">
                  <i className="fas fa-user-tie"></i>
                </div>
                <div className="summary-content">
                  <h3>
                    {subjects.filter((subject) => subject.teacherId).length}
                  </h3>
                  <p>Assigned Teachers</p>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon">
                  <i className="fas fa-star"></i>
                </div>
                <div className="summary-content">
                  <h3>
                    {subjects.reduce(
                      (total, subject) => total + (subject.credits || 0),
                      0
                    )}
                  </h3>
                  <p>Total Credits</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewSubjects;
