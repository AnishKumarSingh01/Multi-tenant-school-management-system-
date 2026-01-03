import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./StudentDashboard.css";

const ViewExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await api.get("/student/exams");
      setExams(response.data);
    } catch (error) {
      console.error("Error fetching exams:", error);
      setError("Error fetching exam schedules");
    } finally {
      setLoading(false);
    }
  };

  const isUpcoming = (examDate) => {
    return new Date(examDate) >= new Date();
  };

  const getDaysUntilExam = (examDate) => {
    const today = new Date();
    const exam = new Date(examDate);
    const diffTime = exam - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExamStatus = (examDate) => {
    const daysUntil = getDaysUntilExam(examDate);
    if (daysUntil < 0) return "past";
    if (daysUntil === 0) return "today";
    if (daysUntil <= 7) return "urgent";
    return "upcoming";
  };

  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      exam.subjectId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.title?.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterType === "all") return matchesSearch;
    if (filterType === "upcoming")
      return matchesSearch && isUpcoming(exam.examDate);
    if (filterType === "past")
      return matchesSearch && !isUpcoming(exam.examDate);
    if (filterType === "urgent")
      return (
        matchesSearch &&
        getDaysUntilExam(exam.examDate) <= 7 &&
        getDaysUntilExam(exam.examDate) >= 0
      );

    return matchesSearch;
  });

  const upcomingExams = filteredExams.filter((exam) =>
    isUpcoming(exam.examDate)
  );
  const pastExams = filteredExams.filter((exam) => !isUpcoming(exam.examDate));

  const getStatusColor = (status) => {
    switch (status) {
      case "urgent":
        return "#dc3545";
      case "today":
        return "#ffc107";
      case "upcoming":
        return "#28a745";
      case "past":
        return "#6c757d";
      default:
        return "#6c757d";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "urgent":
        return "Urgent";
      case "today":
        return "Today";
      case "upcoming":
        return "Upcoming";
      case "past":
        return "Completed";
      default:
        return "Unknown";
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading exam schedules...</p>
      </div>
    );
  }

  return (
    <div className="exams-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/student" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>Exam Schedule</h1>
              <p>View and manage your exam schedules</p>
            </div>
            <div className="header-right">
              <div className="exams-stats">
                <div className="stat-item">
                  <span className="stat-number">{exams.length}</span>
                  <span className="stat-label">Total Exams</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">
                    {
                      exams.filter(
                        (exam) =>
                          getDaysUntilExam(exam.examDate) <= 7 &&
                          getDaysUntilExam(exam.examDate) >= 0
                      ).length
                    }
                  </span>
                  <span className="stat-label">This Week</span>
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
                placeholder="Search exams by subject or title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-group">
              <label>Filter By</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Exams</option>
                <option value="upcoming">Upcoming</option>
                <option value="urgent">This Week</option>
                <option value="past">Past Exams</option>
              </select>
            </div>
          </div>
        </div>

        {/* Upcoming Exams */}
        {upcomingExams.length > 0 && (
          <div className="content-section">
            <div className="section-header">
              <h2>Upcoming Exams</h2>
              <span className="exam-count">{upcomingExams.length} exam(s)</span>
            </div>

            <div className="exams-grid">
              {upcomingExams.map((exam) => {
                const daysUntil = getDaysUntilExam(exam.examDate);
                const status = getExamStatus(exam.examDate);

                return (
                  <div key={exam._id} className={`exam-card ${status}`}>
                    <div className="exam-header">
                      <div className="exam-icon">
                        <i className="fas fa-file-alt"></i>
                      </div>
                      <div className="exam-status">
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(status) }}
                        >
                          {getStatusText(status)}
                        </span>
                      </div>
                    </div>

                    <div className="exam-content">
                      <h4 className="exam-title">{exam.title || "Exam"}</h4>
                      <p className="exam-subject">
                        <i className="fas fa-book"></i>
                        {exam.subjectId?.name} ({exam.subjectId?.code})
                      </p>

                      <div className="exam-details">
                        <div className="detail-item">
                          <i className="fas fa-calendar"></i>
                          <span>
                            {new Date(exam.examDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="detail-item">
                          <i className="fas fa-clock"></i>
                          <span>{exam.examTime || "TBD"}</span>
                        </div>
                        <div className="detail-item">
                          <i className="fas fa-hourglass-half"></i>
                          <span>{exam.duration || "TBD"} minutes</span>
                        </div>
                        {exam.venue && (
                          <div className="detail-item">
                            <i className="fas fa-map-marker-alt"></i>
                            <span>{exam.venue}</span>
                          </div>
                        )}
                      </div>

                      {exam.description && (
                        <p className="exam-description">{exam.description}</p>
                      )}

                      <div className="exam-countdown">
                        <span className="countdown-text">
                          {daysUntil === 0
                            ? "Today"
                            : daysUntil === 1
                            ? "Tomorrow"
                            : `${daysUntil} days away`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Exams */}
        {pastExams.length > 0 && (
          <div className="content-section">
            <div className="section-header">
              <h2>Past Exams</h2>
              <span className="exam-count">{pastExams.length} exam(s)</span>
            </div>

            <div className="exams-grid past-exams">
              {pastExams.map((exam) => (
                <div key={exam._id} className="exam-card past">
                  <div className="exam-header">
                    <div className="exam-icon">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="exam-status">
                      <span className="status-badge completed">Completed</span>
                    </div>
                  </div>

                  <div className="exam-content">
                    <h4 className="exam-title">{exam.title || "Exam"}</h4>
                    <p className="exam-subject">
                      <i className="fas fa-book"></i>
                      {exam.subjectId?.name} ({exam.subjectId?.code})
                    </p>

                    <div className="exam-details">
                      <div className="detail-item">
                        <i className="fas fa-calendar"></i>
                        <span>
                          {new Date(exam.examDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="detail-item">
                        <i className="fas fa-clock"></i>
                        <span>{exam.examTime || "TBD"}</span>
                      </div>
                      {exam.venue && (
                        <div className="detail-item">
                          <i className="fas fa-map-marker-alt"></i>
                          <span>{exam.venue}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredExams.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-calendar-times"></i>
            </div>
            <h3>No exams found</h3>
            <p>
              {searchTerm || filterType !== "all"
                ? "Try adjusting your search or filters"
                : "No exam schedules available yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewExams;
