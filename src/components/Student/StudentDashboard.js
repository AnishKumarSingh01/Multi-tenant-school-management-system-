import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    subjects: 0,
    materials: 0,
    upcomingExams: 0,
    pendingFees: 0,
    recentMaterials: [],
    upcomingExamsList: [],
    recentActivities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardRes, materialsRes, examsRes] = await Promise.all([
        api.get("/student/dashboard"),
        api.get("/student/materials/recent"),
        api.get("/student/exams/upcoming"),
      ]);

      setStats({
        ...dashboardRes.data,
        recentMaterials: materialsRes.data || [],
        upcomingExamsList: examsRes.data || [],
      });
    } catch (error) {
      setError("Failed to load dashboard data");
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Format date to relative time
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Get file icon based on file extension
  const getFileIcon = (filename) => {
    const ext = filename.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf":
        return "far fa-file-pdf text-red-500";
      case "doc":
      case "docx":
        return "far fa-file-word text-blue-500";
      case "xls":
      case "xlsx":
        return "far fa-file-excel text-green-500";
      case "ppt":
      case "pptx":
        return "far fa-file-powerpoint text-orange-500";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "far fa-file-image text-purple-500";
      default:
        return "far fa-file text-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      {/* Enhanced Header */}
      <header className="student-header">
        <div className="student-header-content">
          <div className="header-main">
            <div className="welcome-section">
              <h1>Welcome back, {user?.name?.split(" ")[0]}! </h1> {/* 🎓 */}
              <p>Here's what's happening with your studies today</p>
              <div className="quick-stats">
                <span className="stat-badge">
                  <i className="fas fa-book"></i> {stats.subjects} Subjects
                </span>
                <span className="stat-badge">
                  <i className="fas fa-file"></i> {stats.materials} Materials
                </span>
                <span className="stat-badge">
                  <i className="fas fa-calendar"></i> {stats.upcomingExams}{" "}
                  Exams
                </span>
              </div>
            </div>
            <div className="header-actions">
              <div className="user-profile">
                <div className="avatar">
                  <i className="fas fa-user-graduate"></i>
                </div>
                <div className="user-info">
                  <span style={{ color: "white" }} className="user-name">
                    {user?.name}
                  </span>
                  <span style={{ color: "white" }} className="user-role">
                    Student
                  </span>
                  <span style={{ color: "white" }} className="user-enrollment">
                    #{user?.enrollmentNumber}
                  </span>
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
            className={`tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <i className="fas fa-chart-line"></i>
            Overview
          </button>
          <button
            className={`tab ${activeTab === "materials" ? "active" : ""}`}
            onClick={() => setActiveTab("materials")}
          >
            <i className="fas fa-book"></i>
            Study Materials
          </button>
          <button
            className={`tab ${activeTab === "exams" ? "active" : ""}`}
            onClick={() => setActiveTab("exams")}
          >
            <i className="fas fa-calendar-alt"></i>
            Exam Schedule
          </button>
          <button
            className={`tab ${activeTab === "fees" ? "active" : ""}`}
            onClick={() => setActiveTab("fees")}
          >
            <i className="fas fa-money-bill-wave"></i>
            My Fees
          </button>
          <button
            className={`tab ${activeTab === "subjects" ? "active" : ""}`}
            onClick={() => setActiveTab("subjects")}
          >
            <i className="fas fa-graduation-cap"></i>
            My Subjects
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Enhanced Stats Cards */}
            <div className="stats-grid">
              {/* <div className="stat-card primary">
                <div className="stat-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.subjects || 0}</h3>
                  <p>Enrolled Subjects</p>
                  <span className="stat-trend positive">
                    <i className="fas fa-arrow-up"></i> Active
                  </span>
                </div>
              </div> */}

              <div className="stat-card success">
                <div className="stat-icon">
                  <i className="fas fa-book-open"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.materials || 0}</h3>
                  <p>Study Materials</p>
                  <span className="stat-trend positive">
                    <i className="fas fa-arrow-up"></i> Available
                  </span>
                </div>
              </div>

              <div className="stat-card warning">
                <div className="stat-icon">
                  <i className="fas fa-calendar-check"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.upcomingExams || 0}</h3>
                  <p>Upcoming Exams</p>
                  <span className="stat-trend neutral">
                    <i className="fas fa-clock"></i> Scheduled
                  </span>
                </div>
              </div>

              <div className="stat-card danger">
                <div className="stat-icon">
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.pendingFees || 0}</h3>
                  <p>Pending Fees</p>
                  <span className="stat-trend negative">
                    <i className="fas fa-arrow-down"></i> Due
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="quick-actions-grid">
              <Link to="/student/materials" className="action-card primary">
                <div className="action-icon">
                  <i className="fas fa-download"></i>
                </div>
                <div className="action-content">
                  <h3>Study Materials</h3>
                  <p>Access and download study materials for your subjects</p>
                  <span className="action-hint">Library</span>
                </div>
              </Link>

              <Link to="/student/exams" className="action-card success">
                <div className="action-icon">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <div className="action-content">
                  <h3>Exam Schedule</h3>
                  <p>View upcoming exams and important dates</p>
                  <span className="action-hint">Schedule</span>
                </div>
              </Link>

              <Link to="/student/fees" className="action-card warning">
                <div className="action-icon">
                  <i className="fas fa-credit-card"></i>
                </div>
                <div className="action-content">
                  <h3>Fee Management</h3>
                  <p>Check fee status and make payments</p>
                  <span className="action-hint">Payments</span>
                </div>
              </Link>

              <Link to="/student/subjects" className="action-card info">
                <div className="action-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div className="action-content">
                  <h3>My Subjects</h3>
                  <p>View your enrolled subjects and progress</p>
                  <span className="action-hint">Curriculum</span>
                </div>
              </Link>
            </div>

            {/* Recent Materials Section */}
            {/* <div className="content-section">
              <div className="section-header">
                <h2>Recent Study Materials</h2>
                <Link to="/student/materials" className="view-all-link">
                  View all materials
                </Link>
              </div>

              {stats.recentMaterials.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-book-open"></i>
                  </div>
                  <h3>No recent materials</h3>
                  <p>
                    Check back later for new study materials from your teachers
                  </p>
                </div>
              ) : (
                <div className="materials-grid">
                  {stats.recentMaterials.map((material) => (
                    <div key={material._id} className="material-card">
                      <div className="material-header">
                        <i
                          className={`${getFileIcon(
                            material.fileName
                          )} file-icon`}
                        ></i>
                        <div className="material-meta">
                          <span className="material-subject">
                            {material.subjectId?.name || "No subject"}
                          </span>
                          <span className="material-date">
                            {formatDate(material.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="material-content">
                        <h4 className="material-title">{material.title}</h4>
                        {material.description && (
                          <p className="material-description">
                            {material.description}
                          </p>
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
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div> */}

            {/* Upcoming Exams Section */}
            {/* <div className="content-section">
              <div className="section-header">
                <h2>Upcoming Exams</h2>
                <Link to="/student/exams" className="view-all-link">
                  View all exams
                </Link>
              </div>

              {stats.upcomingExamsList.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-calendar-times"></i>
                  </div>
                  <h3>No upcoming exams</h3>
                  <p>
                    You're all caught up! No exams scheduled in the near future.
                  </p>
                </div>
              ) : (
                <div className="exams-grid">
                  {stats.upcomingExamsList.slice(0, 3).map((exam) => (
                    <div key={exam._id} className="exam-card">
                      <div className="exam-header">
                        <div className="exam-icon">
                          <i className="fas fa-file-alt"></i>
                        </div>
                        <div className="exam-info">
                          <h4 className="exam-title">{exam.title}</h4>
                          <p className="exam-subject">{exam.subjectId?.name}</p>
                        </div>
                        <div className="exam-date">
                          <span className="date-badge">
                            {new Date(exam.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="exam-content">
                        <p className="exam-description">{exam.description}</p>
                        <div className="exam-details">
                          <span className="exam-time">
                            {exam.startTime} - {exam.endTime}
                          </span>
                          <span className="exam-room">
                            Room: {exam.room || "TBD"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div> */}

            {/* Recent Activity Feed */}
            {/* <div className="content-section">
              <div className="section-header">
                <h2>Recent Activity</h2>
              </div>
              <div className="activity-feed">
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-download text-blue-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>Downloaded new study material</p>
                    <span className="activity-time">2 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-calendar text-green-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>New exam scheduled for next week</p>
                    <span className="activity-time">1 day ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">
                    <i className="fas fa-credit-card text-purple-500"></i>
                  </div>
                  <div className="activity-content">
                    <p>Fee payment completed successfully</p>
                    <span className="activity-time">3 days ago</span>
                  </div>
                </div>
              </div>
            </div> */}
          </>
        )}

        {/* Materials Tab */}
        {activeTab === "materials" && (
          <div className="content-section">
            <div className="section-header">
              <h2>Study Materials</h2>
            </div>
            <div className="materials-overview">
              <div className="materials-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.materials}</span>
                  <span className="stat-label">Total Materials</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">
                    {stats.recentMaterials.length}
                  </span>
                  <span className="stat-label">Recently Added</span>
                </div>
              </div>
              <Link to="/student/materials" className="btn btn-outline">
                Browse All Materials
              </Link>
            </div>
          </div>
        )}

        {/* Exams Tab */}
        {activeTab === "exams" && (
          <div className="content-section">
            <div className="section-header">
              <h2>Exam Schedule</h2>
            </div>
            <div className="exams-overview">
              <div className="exams-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.upcomingExams}</span>
                  <span className="stat-label">Upcoming Exams</span>
                </div>
              </div>
              <Link to="/student/exams" className="btn btn-outline">
                View Full Schedule
              </Link>
            </div>
          </div>
        )}

        {/* Fees Tab */}
        {activeTab === "fees" && (
          <div className="content-section">
            <div className="section-header">
              <h2>Fee Management</h2>
            </div>
            <div className="fees-overview">
              <div className="fees-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.pendingFees}</span>
                  <span className="stat-label">Pending Fees</span>
                </div>
              </div>
              <Link to="/student/fees" className="btn btn-outline">
                View Fee Details
              </Link>
            </div>
          </div>
        )}

        {/* Subjects Tab */}
        {activeTab === "subjects" && (
          <div className="content-section">
            <div className="section-header">
              <h2>My Subjects</h2>
            </div>
            <div className="subjects-overview">
              <div className="subjects-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.subjects}</span>
                  <span className="stat-label">Enrolled Subjects</span>
                </div>
              </div>
              <Link to="/student/subjects" className="btn btn-outline">
                View All Subjects
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
