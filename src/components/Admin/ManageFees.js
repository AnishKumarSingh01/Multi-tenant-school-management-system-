import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./ManageFees.css";

const ManageFees = () => {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState(new Set());
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStudentFeesModal, setShowStudentFeesModal] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [studentFees, setStudentFees] = useState([]);
  const [editingFee, setEditingFee] = useState(null);
  const [filters, setFilters] = useState({
    academicYear: new Date().getFullYear(),
    category: "",
    status: "active",
  });
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    dueDate: "",
    description: "",
    academicYear: new Date().getFullYear(),
    isRecurring: false,
    category: "miscellaneous",
  });

  const { user } = useAuth();

  const feeCategories = [
    { value: "tuition", label: "Tuition Fee" },
    { value: "admission", label: "Admission Fee" },
    { value: "exam", label: "Exam Fee" },
    { value: "library", label: "Library Fee" },
    { value: "laboratory", label: "Laboratory Fee" },
    { value: "hostel", label: "Hostel Fee" },
    { value: "transport", label: "Transport Fee" },
    { value: "miscellaneous", label: "Miscellaneous" },
  ];

  // Fetch fees data with filters
  const fetchFees = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.academicYear)
        params.append("academicYear", filters.academicYear);
      if (filters.category) params.append("category", filters.category);
      if (filters.status) params.append("status", filters.status);

      const response = await api.get(`/admin/fees?${params.toString()}`);
      setFees(response.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch fee data");
      console.error("Error fetching fees:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch students for assignment
  const fetchStudents = async () => {
    try {
      const response = await api.get("/admin/users", {
        params: { role: "student", limit: 1000 },
      });
      setStudents(response.data.data || []);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const params = filters.academicYear
        ? `?academicYear=${filters.academicYear}`
        : "";
      const response = await api.get(`/admin/fees/analytics${params}`);
      setAnalytics(response.data);
    } catch (err) {
      console.error("Error fetching analytics:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDateChange = (date) => {
    setFormData((prev) => ({
      ...prev,
      dueDate: date,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      amount: "",
      dueDate: "",
      description: "",
      academicYear: new Date().getFullYear(),
      isRecurring: false,
      category: "miscellaneous",
    });
    setEditingFee(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const feeData = {
        ...formData,
        amount: parseFloat(formData.amount),
        dueDate: formData.dueDate
          ? new Date(formData.dueDate).toISOString()
          : "",
      };

      if (editingFee) {
        await api.put(`/admin/fees/${editingFee._id}`, feeData);
        setSuccess("Fee updated successfully!");
      } else {
        await api.post("/admin/fees", feeData);
        setSuccess("Fee added successfully!");
      }

      await fetchFees();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving fee");
      console.error("Error saving fee:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData({
      name: fee.name,
      amount: fee.amount.toString(),
      dueDate: fee.dueDate ? new Date(fee.dueDate) : "",
      description: fee.description || "",
      academicYear: fee.academicYear || new Date().getFullYear(),
      isRecurring: fee.isRecurring || false,
      category: fee.category || "miscellaneous",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this fee? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/admin/fees/${id}`);
      setSuccess("Fee deleted successfully!");
      await fetchFees();
    } catch (err) {
      setError(err.response?.data?.message || "Error deleting fee");
      console.error("Error deleting fee:", err);
    } finally {
      setLoading(false);
    }
  };

  // New functions for enhanced functionality
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const fetchStudentFees = async (feeId) => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/fees/${feeId}/students`);
      setStudentFees(response.data);
    } catch (err) {
      setError("Failed to fetch student fees");
      console.error("Error fetching student fees:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignFee = async (feeId, studentIds) => {
    try {
      setLoading(true);
      await api.post(`/admin/fees/${feeId}/assign`, { studentIds });
      setSuccess("Fee assigned to students successfully!");
      setShowAssignModal(false);
      await fetchAnalytics();
    } catch (err) {
      setError(err.response?.data?.message || "Error assigning fee");
      console.error("Error assigning fee:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudentFees = (fee) => {
    setSelectedFee(fee);
    fetchStudentFees(fee._id);
    setShowStudentFeesModal(true);
  };

  useEffect(() => {
    fetchFees();
    fetchStudents();
    fetchAnalytics();
  }, []);

  useEffect(() => {
    fetchFees();
    fetchAnalytics();
  }, [filters]);

  if (loading && fees.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading fee data...</p>
      </div>
    );
  }

  return (
    <div className="manage-fees">
      <div className="header">
        <h2 style={{ color: "black" }}>Fee Management System</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <i className="fas fa-plus"></i> Add New Fee Structure
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}

      {/* Analytics Dashboard */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-icon">
            <i className="fas fa-list-alt"></i>
          </div>
          <div className="analytics-content">
            <h3>Fee Structures</h3>
            <p className="analytics-number">
              {analytics.totalFeeStructures || 0}
            </p>
            <span className="analytics-label">Active Structures</span>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-icon success">
            <i className="fas fa-rupee-sign"></i>
          </div>
          <div className="analytics-content">
            <h3>Total Collected</h3>
            <p className="analytics-number">
              ₹{(analytics.totalCollected || 0).toLocaleString("en-IN")}
            </p>
            <span className="analytics-label">This Academic Year</span>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-icon warning">
            <i className="fas fa-clock"></i>
          </div>
          <div className="analytics-content">
            <h3>Pending Amount</h3>
            <p className="analytics-number">
              ₹{(analytics.pendingAmount || 0).toLocaleString("en-IN")}
            </p>
            <span className="analytics-label">Outstanding Fees</span>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-icon danger">
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <div className="analytics-content">
            <h3>Overdue</h3>
            <p className="analytics-number">{analytics.overdueCount || 0}</p>
            <span className="analytics-label">Past Due Date</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-grid">
          <div className="filter-group">
            <label>Academic Year</label>
            <select
              name="academicYear"
              value={filters.academicYear}
              onChange={handleFilterChange}
              className="filter-select"
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() - 2 + i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {feeCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="">All</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fee Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-semibold">
                {editingFee ? "Edit Fee" : "Add New Fee"}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700 text-2xl"
                disabled={loading}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fee Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date <span className="text-red-500">*</span>
                  </label>
                  <DatePicker
                    selected={formData.dueDate}
                    onChange={handleDateChange}
                    minDate={new Date()}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    dateFormat="dd/MM/yyyy"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Academic Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleInputChange}
                    min="2000"
                    max="2100"
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={loading}
                  >
                    {feeCategories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group flex items-center">
                  <input
                    type="checkbox"
                    id="isRecurring"
                    name="isRecurring"
                    checked={formData.isRecurring}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    disabled={loading}
                  />
                  <label
                    htmlFor="isRecurring"
                    className="ml-2 block text-sm text-gray-700"
                  >
                    Recurring Fee
                  </label>
                </div>

                <div className="form-group md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editingFee
                    ? "Update Fee"
                    : "Add Fee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fee Structures Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Name & Category
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Amount
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Due Date
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Academic Year
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Type & Status
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {fees.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center"
                >
                  No fee structures found. Click the "Add New Fee Structure"
                  button to create one.
                </td>
              </tr>
            ) : (
              fees.map((fee) => (
                <tr key={fee._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {fee.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          fee.category === "tuition"
                            ? "bg-purple-100 text-purple-800"
                            : fee.category === "admission"
                            ? "bg-blue-100 text-blue-800"
                            : fee.category === "exam"
                            ? "bg-orange-100 text-orange-800"
                            : fee.category === "library"
                            ? "bg-green-100 text-green-800"
                            : fee.category === "laboratory"
                            ? "bg-yellow-100 text-yellow-800"
                            : fee.category === "hostel"
                            ? "bg-indigo-100 text-indigo-800"
                            : fee.category === "transport"
                            ? "bg-pink-100 text-pink-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {feeCategories.find((cat) => cat.value === fee.category)
                          ?.label || fee.category}
                      </span>
                    </div>
                    {fee.description && (
                      <div className="text-sm text-gray-500 truncate max-w-xs mt-1">
                        {fee.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-gray-900">
                      ₹
                      {parseFloat(fee.amount).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(fee.dueDate).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(fee.dueDate) < new Date() ? (
                        <span className="text-red-600">Overdue</span>
                      ) : (
                        <span className="text-green-600">Upcoming</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                    {fee.academicYear}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex flex-col items-center space-y-1">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          fee.isRecurring
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {fee.isRecurring ? "Recurring" : "One-time"}
                      </span>
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          fee.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {fee.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2 flex-wrap gap-2">
                      <button
                        onClick={() => handleEdit(fee)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                        disabled={loading}
                        title="Edit Fee Structure"
                      >
                        <i className="fas fa-edit mr-1"></i>
                        Edit
                      </button>
                      <button
                        onClick={() => handleViewStudentFees(fee)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
                        disabled={loading}
                        title="View Assigned Students"
                      >
                        <i className="fas fa-users mr-1"></i>
                        View
                      </button>
                      <button
                        onClick={() => {
                          setSelectedFee(fee);
                          setShowAssignModal(true);
                        }}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200"
                        disabled={loading}
                        title="Assign to Students"
                      >
                        <i className="fas fa-user-plus mr-1"></i>
                        Assign
                      </button>
                      <button
                        onClick={() => handleDelete(fee._id)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                        disabled={loading}
                        title="Delete Fee Structure"
                      >
                        <i className="fas fa-trash mr-1"></i>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Assign Fee Modal */}
      {showAssignModal && selectedFee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-semibold">
                Assign "{selectedFee.name}" to Students
              </h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Select students to assign this fee structure. Amount: ₹
                  {selectedFee.amount.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {students.map((student) => {
                  const isChecked = selectedStudentIds.has(student._id);
                  return (
                    <div
                      key={student._id}
                      className="flex items-center p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        id={`student-${student._id}`}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        checked={isChecked}
                        onChange={() => {
                          setSelectedStudentIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(student._id)) next.delete(student._id);
                            else next.add(student._id);
                            return next;
                          });
                        }}
                      />
                      <label
                        htmlFor={`student-${student._id}`}
                        className="ml-3 flex-1"
                      >
                        <div className="text-sm font-medium text-gray-900">
                          {student.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {student.enrollmentNumber || student.email}
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    handleAssignFee(
                      selectedFee._id,
                      Array.from(selectedStudentIds)
                    )
                  }
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Assign Fee
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Fees Modal */}
      {showStudentFeesModal && selectedFee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-semibold">
                Students Assigned to "{selectedFee.name}"
              </h3>
              <button
                onClick={() => setShowStudentFeesModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>
            <div className="p-6">
              {studentFees.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-users text-gray-400 text-4xl mb-4"></i>
                  <p className="text-gray-500">
                    No students assigned to this fee structure yet.
                  </p>
                  <button
                    onClick={() => {
                      setShowStudentFeesModal(false);
                      setShowAssignModal(true);
                    }}
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <i className="fas fa-user-plus mr-2"></i>
                    Assign Students
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Due Date
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {studentFees.map((studentFee) => (
                        <tr key={studentFee._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {studentFee.studentId?.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {studentFee.enrollmentNumber}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="text-sm font-medium text-gray-900">
                              ₹{studentFee.amount.toLocaleString("en-IN")}
                            </div>
                            {studentFee.paidAmount > 0 && (
                              <div className="text-sm text-green-600">
                                Paid: ₹
                                {studentFee.paidAmount.toLocaleString("en-IN")}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                studentFee.status === "paid"
                                  ? "bg-green-100 text-green-800"
                                  : studentFee.status === "partial"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : studentFee.status === "overdue"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {studentFee.status.charAt(0).toUpperCase() +
                                studentFee.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {new Date(studentFee.dueDate).toLocaleDateString(
                              "en-IN"
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                              disabled={studentFee.status === "paid"}
                            >
                              <i className="fas fa-credit-card mr-1"></i>
                              Record Payment
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageFees;
