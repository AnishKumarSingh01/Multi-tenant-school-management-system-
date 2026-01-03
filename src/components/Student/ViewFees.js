import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./StudentDashboard.css";

const ViewFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
  });
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      setLoading(true);
      const response = await api.get("/student/fees");
      setFees(response.data);
      calculateSummary(response.data);
    } catch (error) {
      console.error("Error fetching fees:", error);
      setError("Error fetching fee details");
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (feeData) => {
    const total = feeData.reduce((sum, fee) => sum + fee.amount, 0);
    const paid = feeData
      .filter((fee) => fee.status === "paid")
      .reduce((sum, fee) => sum + fee.amount, 0);
    const pending = feeData
      .filter((fee) => fee.status === "pending")
      .reduce((sum, fee) => sum + fee.amount, 0);
    const overdue = feeData
      .filter((fee) => fee.status === "pending" && isOverdue(fee.dueDate))
      .reduce((sum, fee) => sum + fee.amount, 0);

    setSummary({ total, paid, pending, overdue });
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getFeeStatus = (fee) => {
    if (fee.status === "paid") return "paid";
    if (isOverdue(fee.dueDate)) return "overdue";
    return "pending";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "#28a745";
      case "overdue":
        return "#dc3545";
      case "pending":
        return "#ffc107";
      default:
        return "#6c757d";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "paid":
        return "Paid";
      case "overdue":
        return "Overdue";
      case "pending":
        return "Pending";
      default:
        return "Unknown";
    }
  };

  const filteredFees = fees.filter((fee) => {
    const matchesSearch =
      fee.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.feeStructureId?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    if (filterType === "all") return matchesSearch;
    if (filterType === "pending")
      return matchesSearch && fee.status === "pending";
    if (filterType === "paid") return matchesSearch && fee.status === "paid";
    if (filterType === "overdue")
      return (
        matchesSearch && fee.status === "pending" && isOverdue(fee.dueDate)
      );

    return matchesSearch;
  });

  const pendingFees = filteredFees.filter((fee) => fee.status === "pending");
  const paidFees = filteredFees.filter((fee) => fee.status === "paid");

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading fee details...</p>
      </div>
    );
  }

  return (
    <div className="fees-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-left">
              <Link to="/student" className="back-link">
                <i className="fas fa-arrow-left"></i>
                Back to Dashboard
              </Link>
              <h1>Fee Management</h1>
              <p>View and manage your fee payments</p>
            </div>
            <div className="header-right">
              <div className="fees-stats">
                <div className="stat-item">
                  <span className="stat-number">
                    ${summary.total.toFixed(2)}
                  </span>
                  <span className="stat-label">Total Fees</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">
                    ${summary.pending.toFixed(2)}
                  </span>
                  <span className="stat-label">Pending</span>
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

        {/* Summary Cards */}
        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">
              <i className="fas fa-dollar-sign"></i>
            </div>
            <div className="stat-info">
              <h3>${summary.total.toFixed(2)}</h3>
              <p>Total Fees</p>
              <span className="stat-trend neutral">
                <i className="fas fa-info-circle"></i> All Time
              </span>
            </div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-info">
              <h3>${summary.paid.toFixed(2)}</h3>
              <p>Paid Fees</p>
              <span className="stat-trend positive">
                <i className="fas fa-arrow-up"></i>{" "}
                {summary.total > 0
                  ? ((summary.paid / summary.total) * 100).toFixed(1)
                  : 0}
                %
              </span>
            </div>
          </div>

          <div className="stat-card warning">
            <div className="stat-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-info">
              <h3>${summary.pending.toFixed(2)}</h3>
              <p>Pending Fees</p>
              <span className="stat-trend neutral">
                <i className="fas fa-exclamation-triangle"></i> Due
              </span>
            </div>
          </div>

          <div className="stat-card danger">
            <div className="stat-icon">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <div className="stat-info">
              <h3>${summary.overdue.toFixed(2)}</h3>
              <p>Overdue Fees</p>
              <span className="stat-trend negative">
                <i className="fas fa-arrow-down"></i> Urgent
              </span>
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
                placeholder="Search fees by description..."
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
                <option value="all">All Fees</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        </div>

        {/* Pending Fees */}
        {pendingFees.length > 0 && (
          <div className="content-section">
            <div className="section-header">
              <h2>Pending Fees</h2>
              <span className="fee-count">{pendingFees.length} fee(s)</span>
            </div>

            <div className="fees-grid">
              {pendingFees.map((fee) => {
                const status = getFeeStatus(fee);
                const daysUntilDue = getDaysUntilDue(fee.dueDate);

                return (
                  <div key={fee._id} className={`fee-card ${status}`}>
                    <div className="fee-header">
                      <div className="fee-icon">
                        <i className="fas fa-credit-card"></i>
                      </div>
                      <div className="fee-status">
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(status) }}
                        >
                          {getStatusText(status)}
                        </span>
                      </div>
                    </div>

                    <div className="fee-content">
                      <h4 className="fee-title">
                        {fee.feeStructureId?.name ||
                          fee.description ||
                          "Fee Payment"}
                      </h4>
                      <p className="fee-category">
                        <i className="fas fa-tag"></i>
                        {fee.feeStructureId?.category || "General"}
                      </p>

                      <div className="fee-details">
                        <div className="detail-item">
                          <i className="fas fa-dollar-sign"></i>
                          <span className="amount">
                            ${fee.amount.toFixed(2)}
                          </span>
                        </div>
                        {fee.dueDate && (
                          <div className="detail-item">
                            <i className="fas fa-calendar"></i>
                            <span>
                              {new Date(fee.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        <div className="detail-item">
                          <i className="fas fa-clock"></i>
                          <span>
                            {new Date(fee.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {fee.feeStructureId?.description && (
                        <p className="fee-description">
                          {fee.feeStructureId.description}
                        </p>
                      )}

                      {fee.dueDate && (
                        <div className="fee-countdown">
                          <span className="countdown-text">
                            {isOverdue(fee.dueDate)
                              ? `${Math.abs(daysUntilDue)} days overdue`
                              : daysUntilDue === 0
                              ? "Due today"
                              : daysUntilDue === 1
                              ? "Due tomorrow"
                              : `Due in ${daysUntilDue} days`}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="fee-actions">
                      <button className="btn btn-sm btn-outline" disabled>
                        <i className="fas fa-credit-card"></i>
                        Pay Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Paid Fees */}
        {paidFees.length > 0 && (
          <div className="content-section">
            <div className="section-header">
              <h2>Payment History</h2>
              <span className="fee-count">{paidFees.length} payment(s)</span>
            </div>

            <div className="fees-grid past-fees">
              {paidFees.map((fee) => (
                <div key={fee._id} className="fee-card paid">
                  <div className="fee-header">
                    <div className="fee-icon">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="fee-status">
                      <span className="status-badge paid">Paid</span>
                    </div>
                  </div>

                  <div className="fee-content">
                    <h4 className="fee-title">
                      {fee.feeStructureId?.name ||
                        fee.description ||
                        "Fee Payment"}
                    </h4>
                    <p className="fee-category">
                      <i className="fas fa-tag"></i>
                      {fee.feeStructureId?.category || "General"}
                    </p>

                    <div className="fee-details">
                      <div className="detail-item">
                        <i className="fas fa-dollar-sign"></i>
                        <span className="amount">${fee.amount.toFixed(2)}</span>
                      </div>
                      {fee.dueDate && (
                        <div className="detail-item">
                          <i className="fas fa-calendar"></i>
                          <span>
                            {new Date(fee.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      <div className="detail-item">
                        <i className="fas fa-clock"></i>
                        <span>
                          {new Date(fee.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredFees.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-credit-card"></i>
            </div>
            <h3>No fees found</h3>
            <p>
              {searchTerm || filterType !== "all"
                ? "Try adjusting your search or filters"
                : "No fee records found"}
            </p>
          </div>
        )}

        {/* Payment Instructions */}
        {summary.pending > 0 && (
          <div className="info-section">
            <div className="info-card">
              <div className="info-icon">
                <i className="fas fa-info-circle"></i>
              </div>
              <div className="info-content">
                <h4>Payment Instructions</h4>
                <p>
                  For pending fees, please contact the administration office or
                  visit the student portal to make your payment. Overdue fees
                  may result in additional penalties.
                </p>
                <div className="contact-info">
                  <span>
                    <i className="fas fa-phone"></i> Contact: +1-234-567-8900
                  </span>
                  <span>
                    <i className="fas fa-envelope"></i> Email: fees@college.edu
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewFees;
