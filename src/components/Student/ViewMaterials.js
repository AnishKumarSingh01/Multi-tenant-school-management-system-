import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./StudentDashboard.css";

const ViewMaterials = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await api.get("/student/subjects");
      setSubjects(response.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      setError("Error fetching subjects");
    }
  };

  const fetchMaterials = async (subjectId) => {
    if (!subjectId) {
      setMaterials([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/student/materials/${subjectId}`);
      setMaterials(response.data);
    } catch (error) {
      console.error("Error fetching materials:", error);
      setError("Error fetching study materials");
    }

    setLoading(false);
  };

  const handleSubjectChange = (e) => {
    const subjectId = e.target.value;
    setSelectedSubject(subjectId);
    fetchMaterials(subjectId);
  };

  const handleDownload = async (materialId, fileName) => {
    try {
      const response = await api.get(`/student/download/${materialId}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading file:", error);
      setError("Error downloading file");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (filename) => {
    const ext = filename.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf":
        return "far fa-file-pdf text-red-500";
      case "doc":
      case "docx":
        return "far fa-file-word text-blue-500";
      case "ppt":
      case "pptx":
        return "far fa-file-powerpoint text-orange-500";
      case "jpg":
      case "jpeg":
      case "png":
        return "far fa-file-image text-purple-500";
      default:
        return "far fa-file text-gray-500";
    }
  };

  const filteredAndSortedMaterials = materials
    .filter(
      (material) =>
        material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "name":
          return a.title.localeCompare(b.title);
        case "size":
          return b.fileSize - a.fileSize;
        default:
          return 0;
      }
    });

  return (
    <div className="materials-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/student" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>Study Materials</h1>
              <p>Access and download study materials for your subjects</p>
            </div>
            <div className="header-right">
              <div className="materials-stats">
                <div className="stat-item">
                  <span className="stat-number">{materials.length}</span>
                  <span className="stat-label">Available Materials</span>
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
                onChange={handleSubjectChange}
                className="filter-select"
              >
                <option value="">All Subjects</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name} ({subject.code})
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
                className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Grid View"
              >
                <i className="fas fa-th"></i>
              </button>
              <button
                className={`view-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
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
            <span className="stat-number">
              {filteredAndSortedMaterials.length}
            </span>
            <span className="stat-label">Showing</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {materials.reduce(
                (total, material) => total + material.fileSize,
                0
              ) > 0
                ? formatFileSize(
                    materials.reduce(
                      (total, material) => total + material.fileSize,
                      0
                    )
                  )
                : "0 Bytes"}
            </span>
            <span className="stat-label">Total Size</span>
          </div>
        </div>

        {/* Materials Display */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading materials...</p>
          </div>
        ) : filteredAndSortedMaterials.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-book-open"></i>
            </div>
            <h3>No materials found</h3>
            <p>
              {searchTerm || selectedSubject
                ? "Try adjusting your search or filters"
                : "Select a subject to view available study materials"}
            </p>
          </div>
        ) : (
          <div className={`materials-container ${viewMode}`}>
            {viewMode === "grid" ? (
              <div className="materials-grid">
                {filteredAndSortedMaterials.map((material) => (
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
                          {new Date(material.createdAt).toLocaleDateString()}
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
                      <div className="material-details">
                        <span className="file-size">
                          {formatFileSize(material.fileSize)}
                        </span>
                        <span className="file-type">
                          {material.fileName.split(".").pop().toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="material-actions">
                      <button
                        onClick={() =>
                          handleDownload(material._id, material.fileName)
                        }
                        className="btn btn-sm btn-outline"
                        title="Download"
                      >
                        <i className="fas fa-download"></i>
                        Download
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
                      <i
                        className={`${getFileIcon(
                          material.fileName
                        )} file-icon`}
                      ></i>
                      <div className="material-details">
                        <h4 className="material-title">{material.title}</h4>
                        <div className="material-meta">
                          <span className="subject">
                            {material.subjectId?.name || "No subject"}
                          </span>
                          <span className="size">
                            {formatFileSize(material.fileSize)}
                          </span>
                          <span className="date">
                            {new Date(material.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {material.description && (
                          <p className="material-description">
                            {material.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="material-actions">
                      <button
                        onClick={() =>
                          handleDownload(material._id, material.fileName)
                        }
                        className="btn btn-sm btn-outline"
                        title="Download"
                      >
                        <i className="fas fa-download"></i>
                        Download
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

export default ViewMaterials;
