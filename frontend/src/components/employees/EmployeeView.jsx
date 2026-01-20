import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeesAPI } from '../../services/api/employees';
import { format } from 'date-fns';
import AppLayout from '../layout/AppLayout';
import { formatTimeRange } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';
import EmployeeShiftLimits from './EmployeeShiftLimits';
import EmployeeHoursLimits from './EmployeeHoursLimits';
import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaBriefcase,
  FaCircle,
  FaList,
  FaClock,
  FaCalendarAlt,
  FaHeading,
  FaStickyNote,
  FaUsers
} from 'react-icons/fa';

const EmployeeView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const settings = useSettings();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchEmployee();
    }
  }, [id]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await employeesAPI.get(id);
      setEmployee(response.data.data || response.data);
    } catch (err) {
      setError('Failed to fetch employee details');
      console.error('Error fetching employee:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <AppLayout activeTabOverride="employees">
        <div className="py-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading employee details...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !employee) {
    return (
      <AppLayout activeTabOverride="employees">
        <div className="py-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error || 'Employee not found'}</p>
            <button
              onClick={() => navigate('/employees')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Back to Employees
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const rotas = employee.rotas || [];
  const shiftCount = employee.shift_count || employee.rotas_count || rotas.length;

  // Calculate shift counts for different periods
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.toDateString();

  const shiftsThisYear = rotas.filter(rota => {
    if (!rota.shift?.date) return false;
    const shiftDate = new Date(rota.shift.date);
    return shiftDate.getFullYear() === currentYear;
  }).length;

  const shiftsThisMonth = rotas.filter(rota => {
    if (!rota.shift?.date) return false;
    const shiftDate = new Date(rota.shift.date);
    return shiftDate.getFullYear() === currentYear && shiftDate.getMonth() === currentMonth;
  }).length;

  const shiftsToday = rotas.filter(rota => {
    if (!rota.shift?.date) return false;
    const shiftDate = new Date(rota.shift.date);
    return shiftDate.toDateString() === currentDay;
  }).length;

  return (
    <AppLayout activeTabOverride="employees">
      <div className="mb-4">
        <button
          onClick={() => navigate('/employees')}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Employees
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        {/* Employee Header */}
        <div className="mb-6 border-b border-gray-200 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{employee.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1.5">
                  <FaEnvelope className="text-gray-400" />
                  {employee.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <FaBriefcase className="text-gray-400" />
                  {employee.role}
                </span>
                <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs leading-5 font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                  <FaCircle className="text-xs" />
                  {employee.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Employee Details */}
        <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaUser className="text-gray-400" />
                Full Name
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{employee.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaEnvelope className="text-gray-400" />
                Email
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{employee.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaBriefcase className="text-gray-400" />
                Role
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{employee.role}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaCircle className="text-gray-400" />
                Status
              </dt>
              <dd className="mt-1">
                <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-xs leading-5 font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                  <FaCircle className="text-xs" />
                  {employee.status}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FaList className="text-gray-400" />
                Total Shifts Assigned
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{shiftCount}</dd>
            </div>
          </dl>
        </div>

        {/* Shift Count Breakdown */}
        <div className="px-4 py-5 sm:px-6 border-t border-gray-200 bg-white">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Shift Count Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-md p-3 border border-gray-200">
              <div className="text-xs text-gray-500 mb-1">Total</div>
              <div className="text-xl font-semibold text-gray-900">{shiftCount}</div>
            </div>
            <div className="bg-gray-50 rounded-md p-3 border border-gray-200">
              <div className="text-xs text-gray-500 mb-1">This Year</div>
              <div className="text-xl font-semibold text-gray-900">{shiftsThisYear}</div>
            </div>
            <div className="bg-gray-50 rounded-md p-3 border border-gray-200">
              <div className="text-xs text-gray-500 mb-1">This Month</div>
              <div className="text-xl font-semibold text-gray-900">{shiftsThisMonth}</div>
            </div>
            <div className="bg-gray-50 rounded-md p-3 border border-gray-200">
              <div className="text-xs text-gray-500 mb-1">Today</div>
              <div className="text-xl font-semibold text-gray-900">{shiftsToday}</div>
            </div>
          </div>
        </div>

        {/* Shift Limits Section */}
        <div className="px-4 py-5 sm:px-6 border-t border-gray-200 bg-gray-50">
          <EmployeeShiftLimits employeeId={employee.id} />
        </div>

        {/* Hours Limits Section */}
        <div className="px-4 py-5 sm:px-6 border-t border-gray-200 bg-white">
          <EmployeeHoursLimits employeeId={employee.id} />
        </div>

        {/* Shifts/Rotas Section */}
        <div className="px-4 py-5 sm:px-6 border-t border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
            <FaClock className="text-blue-600" />
            Shifts Assigned
          </h2>
          {rotas.length > 0 ? (
            <div className="overflow-x-auto bg-white rounded-lg p-4">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaHeading className="text-gray-400" />
                        Shift Title
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-400" />
                        Date
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaClock className="text-gray-400" />
                        Time
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaCircle className="text-gray-400" />
                        Status
                      </div>
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FaStickyNote className="text-gray-400" />
                        Notes
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {rotas.map((rota) => {
                    const shift = rota.shift;
                    if (!shift) return null;
                    
                    return (
                      <tr
                        key={rota.id}
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(`/shift/${shift.id}`)}
                      >
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {shift.title}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {shift.date_formatted || (shift.date ? format(new Date(shift.date), 'MMM dd, yyyy') : 'N/A')}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {shift.start_time && shift.end_time 
                            ? (shift.start_time_formatted && shift.end_time_formatted
                                ? `${shift.start_time_formatted} - ${shift.end_time_formatted}`
                                : formatTimeRange(shift.start_time, shift.end_time, settings))
                            : `${shift.start_time || ''} - ${shift.end_time || ''}`
                          }
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              shift.status === 'Scheduled'
                                ? 'bg-blue-100 text-blue-800'
                                : shift.status === 'Completed'
                                ? 'bg-green-100 text-green-800'
                                : shift.status === 'Cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {shift.status}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-sm text-gray-500">
                          {rota.notes || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-md">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="mt-2 text-sm text-gray-500">No shifts assigned to this employee</p>
            </div>
          )}
        </div>

        {/* Created/Updated Info */}
        {(employee.created_at || employee.updated_at) && (
          <div className="px-4 py-4 sm:px-6 border-t border-gray-200 bg-gray-50">
            <div className="text-xs text-gray-500">
              {employee.created_at && (
                <span>Created: {format(new Date(employee.created_at), 'MMM dd, yyyy HH:mm')}</span>
              )}
              {employee.updated_at && employee.updated_at !== employee.created_at && (
                <span className={employee.created_at ? ' ml-4' : ''}>
                  Updated: {format(new Date(employee.updated_at), 'MMM dd, yyyy HH:mm')}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default EmployeeView;
