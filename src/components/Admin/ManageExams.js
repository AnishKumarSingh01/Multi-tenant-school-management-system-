import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './ManageExams.css';

const ManageExams = () => {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    subjectId: '',
    examDate: new Date(),
    examTime: '09:00',
    duration: 60, // in minutes
    venue: ''
  });

  const { user } = useAuth();

  // Generate time options from 8 AM to 8 PM in 30-minute intervals
  const timeOptions = [];
  for (let hour = 8; hour <= 20; hour++) {
    for (let minute of ['00', '30']) {
      timeOptions.push(`${hour.toString().padStart(2, '0')}:${minute}`);
    }
  }

  // Fetch exams data
  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/exams');
      setExams(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch exam schedule');
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch subjects for dropdown
  const fetchSubjects = async () => {
    try {
      const response = await api.get('/admin/subjects');
      setSubjects(response.data);
    } catch (err) {
      console.error('Error fetching subjects:', err);
      setError('Failed to load subjects');
    }
  };

  useEffect(() => {
    fetchExams();
    fetchSubjects();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      examDate: date
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Combine date and time
      const [hours, minutes] = formData.examTime.split(':');
      const examDateTime = new Date(formData.examDate);
      examDateTime.setHours(hours, minutes, 0, 0);
      
      await api.post('/admin/exams', {
        subjectId: formData.subjectId,
        examDate: examDateTime,
        examTime: formData.examTime,
        duration: parseInt(formData.duration, 10),
        venue: formData.venue
      });
      
      setShowForm(false);
      fetchExams();
      // Reset form
      setFormData({
        subjectId: '',
        examDate: new Date(),
        examTime: '09:00',
        duration: 60,
        venue: ''
      });
      setError('');
    } catch (err) {
      console.error('Error scheduling exam:', err);
      const errorMessage = err.response?.data?.message || 'Failed to schedule exam. Please try again.';
      setError(errorMessage);
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="manage-exams">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Exam Schedule</h1><br />
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          {showForm ? 'Cancel' : 'Schedule New Exam'}
        </button>
      </div>
      <br />

      {error && (
        <div className="error-message mb-4">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 style={{ color: 'green' }} className="text-xl font-semibold mb-4">Schedule New Exam</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <select
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded"
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <DatePicker
                  selected={formData.examDate}
                  onChange={handleDateChange}
                  minDate={new Date()}
                  className="w-full p-2 border border-gray-300 rounded"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time *
                </label>
                <select
                  name="examTime"
                  value={formData.examTime}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded"
                  required
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  name="duration"
                  min="30"
                  max="240"
                  step="30"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Venue *
                </label>
                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="submit"
                className="btn btn-primary bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
              >
                Schedule Exam
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-6 text-center">Loading exam schedule...</div>
        ) : exams.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No exams scheduled yet. Click "Schedule New Exam" to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Venue
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {exams.map((exam) => (
                  <tr key={exam._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {exam.subjectId?.name || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(exam.examDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {exam.duration} minutes
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {exam.venue || '-'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageExams;
