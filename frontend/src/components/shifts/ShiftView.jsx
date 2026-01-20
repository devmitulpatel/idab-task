import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { shiftsAPI } from '../../services/api/shifts';
import { format } from 'date-fns';
import AppLayout from '../layout/AppLayout';
import { useSettings } from '../../contexts/SettingsContext';
import { formatTime, formatTimeRange } from '../../utils/timeFormat';
import {
  FaArrowLeft,
  FaClock,
  FaCalendarAlt,
  FaCircle,
  FaHeading,
  FaUser,
  FaEnvelope,
  FaBriefcase,
  FaUsers
} from 'react-icons/fa';

const ShiftView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const settings = useSettings();
  const [shift, setShift] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchShift();
    }
  }, [id]);

  const fetchShift = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await shiftsAPI.get(id);
      setShift(response.data.data || response.data);
    } catch (err) {
      setError('Failed to fetch shift details');
      console.error('Error fetching shift:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <AppLayout activeTabOverride="shifts">
        <div className="py-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading shift details...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !shift) {
    return (
      <AppLayout activeTabOverride="shifts">
        <div className="py-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error || 'Shift not found'}</p>
            <button
              onClick={() => navigate('/shifts')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Back to Shifts
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const assignedEmployees = shift.assigned_employees || shift.rotas?.map(r => r.employee).filter(Boolean) || [];

  return (
    <AppLayout activeTabOverride="shifts">
      <div className="mb-4">
        <button
          onClick={() => navigate('/shifts')}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Shifts
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        {/* Shift Header */}
        <div className="mb-6 border-b border-gray-200 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{shift.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1.5">
                  <FaCalendarAlt className="text-gray-400" />
                  {shift.date_formatted || (shift.date ? format(new Date(shift.date), 'MMM dd, yyyy') : 'N/A')}
                </span>
                <span className="flex items-center gap-1.5">
                  <FaClock className="text-gray-400" />
                  {shift.start_time && shift.end_time 
                    ? (shift.start_time_formatted && shift.end_time_formatted
                        ? `${shift.start_time_formatted} - ${shift.end_time_formatted}`
                        : formatTimeRange(shift.start_time, shift.end_time, settings))
                    : `${shift.start_time || ''} - ${shift.end_time || ''}`
                  }
                </span>
                <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs leading-5 font-semibold rounded-full ${getStatusColor(shift.status)}`}>
                  <FaCircle className="text-xs" />
                  {shift.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Shift Details */}
        <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaHeading className="text-gray-400" />
                Shift Title
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{shift.title}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaCalendarAlt className="text-gray-400" />
                Date
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {shift.date_formatted || (shift.date ? format(new Date(shift.date), 'MMMM dd, yyyy') : 'N/A')}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaClock className="text-gray-400" />
                Start Time
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{shift.start_time_formatted || formatTime(shift.start_time, settings) || shift.start_time}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaClock className="text-gray-400" />
                End Time
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{shift.end_time_formatted || formatTime(shift.end_time, settings) || shift.end_time}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaCircle className="text-gray-400" />
                Status
              </dt>
              <dd className="mt-1">
                <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs leading-5 font-semibold rounded-full ${getStatusColor(shift.status)}`}>
                  <FaCircle className="text-xs" />
                  {shift.status}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaUsers className="text-gray-400" />
                Assigned Employees
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{assignedEmployees.length}</dd>
            </div>
          </dl>
        </div>

        {/* Assigned Employees Section */}
        <div className="px-4 py-5 sm:px-6 border-t border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
            <FaUsers className="text-blue-600" />
            Assigned Employees
          </h2>
          {assignedEmployees.length > 0 ? (
            <div className="overflow-x-auto bg-white rounded-lg p-4">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-gray-400" />
                        Name
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaEnvelope className="text-gray-400" />
                        Email
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaBriefcase className="text-gray-400" />
                        Role
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaCircle className="text-gray-400" />
                        Status
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {assignedEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/employee/${employee.id}`)}
                    >
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.name}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.email}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.role}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            employee.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {employee.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-md">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="mt-2 text-sm text-gray-500">No employees assigned to this shift</p>
            </div>
          )}
        </div>

        {/* Created/Updated Info */}
        {(shift.created_at || shift.updated_at) && (
          <div className="px-4 py-4 sm:px-6 border-t border-gray-200 bg-gray-50">
            <div className="text-xs text-gray-500">
              {shift.created_at && (
                <span>Created: {format(new Date(shift.created_at), 'MMM dd, yyyy HH:mm')}</span>
              )}
              {shift.updated_at && shift.updated_at !== shift.created_at && (
                <span className={shift.created_at ? ' ml-4' : ''}>
                  Updated: {format(new Date(shift.updated_at), 'MMM dd, yyyy HH:mm')}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ShiftView;
