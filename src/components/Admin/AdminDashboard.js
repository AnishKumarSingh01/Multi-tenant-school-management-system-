import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ManageFees from "./ManageFees";
import ManageExams from "./ManageExams";
import api from "../../services/api";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({});
  const [colleges, setColleges] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [studentMeta, setStudentMeta] = useState({
    total: 0,
    page: 1,
    limit: 100,
  });
  const [teacherMeta, setTeacherMeta] = useState({
    total: 0,
    page: 1,
    limit: 100,
  });
  const [newSubject, setNewSubject] = useState({ name: "", code: "" });
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const [teacherSearchTerm, setTeacherSearchTerm] = useState("");
  const [studentError, setStudentError] = useState("");
  const [teacherError, setTeacherError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    fetchColleges();
    fetchSubjects();
  }, []);

  // Fetch students
  const fetchStudents = async ({ q = "", page = 1, limit = 100 } = {}) => {
    try {
      setLoadingStudents(true);
      setStudentError("");
      const response = await api.get("/admin/users", {
        params: { role: "student", q, page, limit },
      });
      setStudents(response.data.data || []);
      setStudentMeta({
        total: response.data.total || 0,
        page: response.data.page || 1,
        limit: response.data.limit || limit,
      });
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudentError("Failed to load students");
    } finally {
      setLoadingStudents(false);
    }
  };

  // Fetch teachers
  const fetchTeachers = async ({ q = "", page = 1, limit = 100 } = {}) => {
    try {
      setLoadingTeachers(true);
      setTeacherError("");
      const response = await api.get("/admin/users", {
        params: { role: "teacher", q, page, limit },
      });
      setTeachers(response.data.data || []);
      setTeacherMeta({
        total: response.data.total || 0,
        page: response.data.page || 1,
        limit: response.data.limit || limit,
      });
    } catch (error) {
      console.error("Error fetching teachers:", error);
      setTeacherError("Failed to load teachers");
    } finally {
      setLoadingTeachers(false);
    }
  };

  // Debounced search values
  const debouncedStudentSearch = useDebounce(studentSearchTerm, 300);
  const debouncedTeacherSearch = useDebounce(teacherSearchTerm, 300);

  // Load data when tabs/search change
  useEffect(() => {
    if (activeTab === "students") {
      fetchStudents({
        q: debouncedStudentSearch,
        page: 1,
        limit: studentMeta.limit,
      });
    }
  }, [activeTab, debouncedStudentSearch]);

  useEffect(() => {
    if (activeTab === "teachers") {
      fetchTeachers({
        q: debouncedTeacherSearch,
        page: 1,
        limit: teacherMeta.limit,
      });
    }
  }, [activeTab, debouncedTeacherSearch]);

  // Small debounce hook
  function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);
      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);
    return debouncedValue;
  }

  const fetchDashboardData = async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const fetchColleges = async () => {
    try {
      const response = await api.get("/admin/colleges");
      setColleges(response.data);
    } catch (error) {
      console.error("Error fetching colleges:", error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await api.get("/admin/subjects");
      setSubjects(response.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const handleCollegeSwitch = async (schoolId) => {
    try {
      await api.put("/admin/switch-college", { schoolId });
      window.location.reload();
    } catch (error) {
      console.error("Error switching school:", error);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/subjects", newSubject);
      setNewSubject({ name: "", code: "" });
      setShowSubjectForm(false);
      fetchSubjects();
    } catch (error) {
      console.error("Error adding subject:", error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderDashboard = () => (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.students || 0}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.teachers || 0}</h3>
          <p>Total Teachers</p>
        </div>
        <div className="stat-card">
          <h3>{stats.subjects || 0}</h3>
          <p>Total Subjects</p>
        </div>
        <div className="stat-card">
          <h3>{stats.fees || 0}</h3>
          <p>Fee Records</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Quick Actions */}
        <div className="card">
          <h3 className="mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              className="action-card"
              onClick={() => setActiveTab("fees")}
            >
              <i className="fas fa-money-bill-wave text-blue-500 text-2xl mb-2"></i>
              <span>Manage Fees</span>
            </button>
            <button
              className="action-card"
              onClick={() => setActiveTab("exams")}
            >
              <i className="fas fa-clipboard-list text-green-500 text-2xl mb-2"></i>
              <span>Schedule Exams</span>
            </button>
            <button
              className="action-card"
              onClick={() => setActiveTab("students")}
            >
              <i className="fas fa-user-graduate text-purple-500 text-2xl mb-2"></i>
              <span>Manage Students</span>
            </button>
            <button
              className="action-card"
              onClick={() => setActiveTab("teachers")}
            >
              <i className="fas fa-chalkboard-teacher text-yellow-500 text-2xl mb-2"></i>
              <span>Manage Teachers</span>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {subjects.slice(0, 3).map((subject) => (
              <div
                key={subject._id}
                className="flex items-center p-3 bg-gray-50 rounded-lg"
              >
                <div className="bg-blue-100 p-2 rounded-full mr-3">
                  <i className="fas fa-book text-blue-500"></i>
                </div>
                <div>
                  <p className="font-medium">
                    New subject added: {subject.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(subject.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {subjects.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                No recent activity
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Subjects */}
      <div className="card mt-6">
        <div className="flex justify-between items-center mb-4">
          <h3>Recent Subjects</h3>
          <button
            className="text-sm text-blue-600 hover:text-blue-800"
            onClick={() => setActiveTab("subjects")}
          >
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {subjects.slice(0, 5).map((subject) => (
                <tr key={subject._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {subject.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {subject.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(subject.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {subjects.length === 0 && (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No subjects found. Add your first subject to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <select
              onChange={(e) => handleCollegeSwitch(e.target.value)}
              style={{ padding: "8px" }}
            >
              <option value="">Switch School</option>
              {colleges.map((college) => (
                <option key={college._id} value={college._id}>
                  {college.name}
                </option>
              ))}
            </select>
            <div className="user-info">
              <span>
                <strong>{user?.name}</strong>
              </span>
              <span>{user?.school}</span>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={`tab ${activeTab === "fees" ? "active" : ""}`}
            onClick={() => setActiveTab("fees")}
          >
            Fees
          </button>
          <button
            className={`tab ${activeTab === "exams" ? "active" : ""}`}
            onClick={() => setActiveTab("exams")}
          >
            Exams
          </button>
          <button
            className={`tab ${activeTab === "students" ? "active" : ""}`}
            onClick={() => setActiveTab("students")}
          >
            Students
          </button>
          <button
            className={`tab ${activeTab === "teachers" ? "active" : ""}`}
            onClick={() => setActiveTab("teachers")}
          >
            Teachers
          </button>
          <button
            className={`tab ${activeTab === "subjects" ? "active" : ""}`}
            onClick={() => setActiveTab("subjects")}
          >
            Subjects
          </button>
        </div>

        <div className="tab-content">
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "fees" && <ManageFees />}
          {activeTab === "exams" && <ManageExams />}
          {activeTab === "students" && (
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "15px",
                }}
              >
                <h3>Student Management</h3>
                <div
                  style={{ display: "flex", gap: "10px", alignItems: "center" }}
                >
                  <input
                    type="text"
                    placeholder="Search by name, email, enrollment..."
                    value={studentSearchTerm}
                    onChange={(e) => setStudentSearchTerm(e.target.value)}
                    style={{ padding: "8px 10px", minWidth: "280px" }}
                  />
                  <button
                    className="btn"
                    onClick={() =>
                      fetchStudents({
                        q: debouncedStudentSearch,
                        page: 1,
                        limit: studentMeta.limit,
                      })
                    }
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {studentError && (
                <div
                  className="alert alert-danger"
                  style={{ marginBottom: "10px" }}
                >
                  {studentError}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Enrollment No.
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loadingStudents ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-4 text-center text-gray-500"
                        >
                          Loading students...
                        </td>
                      </tr>
                    ) : students.length === 0 ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-4 text-center text-gray-500"
                        >
                          No students found.
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr key={s._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {s.name}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {s.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                              {s.enrollmentNumber || "—"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {s.createdAt
                              ? new Date(s.createdAt).toLocaleDateString()
                              : "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: "10px", color: "#6b7280" }}>
                Showing {students.length} of {studentMeta.total} students
              </div>
            </div>
          )}
          {activeTab === "teachers" && (
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "15px",
                }}
              >
                <h3>Teacher Management</h3>
                <div
                  style={{ display: "flex", gap: "10px", alignItems: "center" }}
                >
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={teacherSearchTerm}
                    onChange={(e) => setTeacherSearchTerm(e.target.value)}
                    style={{ padding: "8px 10px", minWidth: "280px" }}
                  />
                  <button
                    className="btn"
                    onClick={() =>
                      fetchTeachers({
                        q: debouncedTeacherSearch,
                        page: 1,
                        limit: teacherMeta.limit,
                      })
                    }
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {teacherError && (
                <div
                  className="alert alert-danger"
                  style={{ marginBottom: "10px" }}
                >
                  {teacherError}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loadingTeachers ? (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-6 py-4 text-center text-gray-500"
                        >
                          Loading teachers...
                        </td>
                      </tr>
                    ) : teachers.length === 0 ? (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-6 py-4 text-center text-gray-500"
                        >
                          No teachers found.
                        </td>
                      </tr>
                    ) : (
                      teachers.map((t) => (
                        <tr key={t._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {t.name}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {t.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {t.createdAt
                              ? new Date(t.createdAt).toLocaleDateString()
                              : "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: "10px", color: "#6b7280" }}>
                Showing {teachers.length} of {teacherMeta.total} teachers
              </div>
            </div>
          )}
          {activeTab === "subjects" && (
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h3>Manage Subjects</h3>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowSubjectForm(true)}
                >
                  Add Subject
                </button>
              </div>

              {showSubjectForm && (
                <div
                  className="card"
                  style={{ marginBottom: "20px", backgroundColor: "#f8f9fa" }}
                >
                  <h4>Add New Subject</h4>
                  <form onSubmit={handleAddSubject}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "15px",
                      }}
                    >
                      <div className="form-group">
                        <label>Subject Name:</label>
                        <input
                          type="text"
                          value={newSubject.name}
                          onChange={(e) =>
                            setNewSubject({
                              ...newSubject,
                              name: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Subject Code:</label>
                        <input
                          type="text"
                          value={newSubject.code}
                          onChange={(e) =>
                            setNewSubject({
                              ...newSubject,
                              code: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginTop: "15px",
                      }}
                    >
                      <button type="submit" className="btn btn-success">
                        Add Subject
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setShowSubjectForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Code
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Teacher
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {subjects.map((subject) => (
                      <tr key={subject._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {subject.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {subject.code}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {subject.teacherId?.name || "Unassigned"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {subject.createdAt
                            ? new Date(subject.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <AssignTeacher
                            subject={subject}
                            onAssigned={fetchSubjects}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

// Inline component to assign a teacher to a subject
const AssignTeacher = ({ subject, onAssigned }) => {
  const [teachers, setTeachers] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [selectedTeacher, setSelectedTeacher] = React.useState(
    subject.teacherId?._id || ""
  );
  const [error, setError] = React.useState("");

  const loadTeachers = async () => {
    try {
      setLoading(true);
      setError("");
      const resp = await api.get("/admin/users", {
        params: { role: "teacher", limit: 1000 },
      });
      setTeachers(resp.data.data || []);
    } catch (e) {
      setError("Failed to load teachers");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssign = async () => {
    if (!selectedTeacher) return;
    try {
      setLoading(true);
      await api.put(`/admin/subjects/${subject._id}/assign-teacher`, {
        teacherId: selectedTeacher,
      });
      onAssigned && onAssigned();
    } catch (e) {
      setError(e.response?.data?.message || "Failed to assign teacher");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <select
        value={selectedTeacher}
        onChange={(e) => setSelectedTeacher(e.target.value)}
        className="border px-2 py-1 rounded"
        disabled={loading}
      >
        <option value="">Select teacher</option>
        {teachers.map((t) => (
          <option key={t._id} value={t._id}>
            {t.name}
          </option>
        ))}
      </select>
      <button
        className="btn"
        onClick={handleAssign}
        disabled={loading || !selectedTeacher}
      >
        Assign
      </button>
      {error && <span className="text-red-500 text-xs ml-2">{error}</span>}
    </div>
  );
};
