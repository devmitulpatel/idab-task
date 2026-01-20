import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { shiftsAPI } from '../../services/api/shifts';
import { format } from 'date-fns';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaCalendarAlt, 
  FaClock,
  FaHeading,
  FaCircle,
  FaCheckCircle
} from 'react-icons/fa';
import ShiftForm from './ShiftForm';
import { formatTimeRange } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';

const ShiftsList = () => {
  const navigate = useNavigate();
  const settings = useSettings();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, per_page: 10, total: 0, last_page: 1 });
  const [showForm, setShowForm] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);

  useEffect(() => {
    fetchShifts();
  }, [pagination.current_page, pagination.per_page]);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await shiftsAPI.getAll({ per_page: pagination.per_page, page: pagination.current_page });
      
      // Handle paginated response structure from Laravel
      // Laravel Resource collections return: { data: [...], links: {...}, meta: { current_page, total, etc } }
      if (response.data) {
        const shiftsData = response.data.data || [];
        const meta = response.data.meta || {};
        
        setShifts(shiftsData);
        // Extract pagination metadata from meta object
        setPagination({
          current_page: meta.current_page || 1,
          per_page: meta.per_page || 10,
          total: meta.total || 0,
          last_page: meta.last_page || 1,
        });
      }
    } catch (err) {
      setError('Failed to fetch shifts');
      console.error('Error fetching shifts:', err);
      // Reset to empty state on error
      setShifts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedShift(null);
    setShowForm(true);
  };

  const handleEdit = (shift) => {
    setSelectedShift(shift);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shift?')) {
      return;
    }

    try {
      await shiftsAPI.delete(id);
      fetchShifts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete shift');
    }
  };

  const handleFormSuccess = () => {
    fetchShifts();
  };

  const handlePageChange = (page) => {
    setPagination({ ...pagination, current_page: page });
  };

  const handlePerPageChange = (perPage) => {
    setPagination({ ...pagination, per_page: parseInt(perPage), current_page: 1 });
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, pagination.current_page - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(pagination.last_page, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) pages.push('...');
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (endPage < pagination.last_page) {
      if (endPage < pagination.last_page - 1) pages.push('...');
      pages.push(pagination.last_page);
    }

    return pages;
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

  if (loading) return <div className="text-center py-8">Loading shifts...</div>;
  if (error) return <div className="text-red-600 py-8">{error}</div>;

  return (
    <div className="pt-2 pb-4 sm:py-6">
      {showForm && (
        <ShiftForm
          shift={selectedShift}
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4">
            <h2 className="text-lg sm:text-xl font-medium text-gray-900 flex items-center gap-2">
              <FaClock className="text-blue-600" />
              Shifts
            </h2>
            <button
              onClick={handleCreate}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium whitespace-nowrap flex items-center gap-2 justify-center"
            >
              <FaPlus />
              Create Shift
            </button>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg bg-white">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaHeading className="text-gray-400" />
                          Title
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
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {shifts.map((shift) => (
                      <tr
                        key={shift.id}
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(`/shift/${shift.id}`)}
                      >
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {shift.title}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {format(new Date(shift.date), 'MMM dd, yyyy')}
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
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                              shift.status
                            )}`}
                          >
                            {shift.status}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <button
                              onClick={() => handleEdit(shift)}
                              className="text-blue-600 hover:text-blue-900 font-medium flex items-center gap-1.5 hover:underline"
                              title="Edit shift"
                            >
                              <FaEdit className="text-sm" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDelete(shift.id)}
                              className="text-red-600 hover:text-red-900 font-medium flex items-center gap-1.5 hover:underline"
                              title="Delete shift"
                            >
                              <FaTrash className="text-sm" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Pagination */}
        {shifts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                  {pagination.total > 0 ? (
                    <>
                      <strong>{pagination.total}</strong> total result{pagination.total !== 1 ? 's' : ''}
                    </>
                  ) : (
                    <>No results</>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">Rows per page:</label>
                  <select
                    value={pagination.per_page}
                    onChange={(e) => handlePerPageChange(e.target.value)}
                    className="px-2 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                  </select>
                </div>
              </div>
              {pagination.last_page > 1 ? (
                  <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={pagination.current_page === 1}
                    className="px-2 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 min-w-[2.5rem]"
                    title="First page"
                  >
                    ««
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                    disabled={pagination.current_page === 1}
                    className="px-3 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 whitespace-nowrap"
                  >
                    Prev
                  </button>
                  <div className="flex flex-wrap gap-1 sm:gap-2">
                    {getPageNumbers().map((page, index) => (
                      <button
                        key={index}
                        onClick={() => typeof page === 'number' && handlePageChange(page)}
                        disabled={page === '...'}
                        className={`px-3 py-1.5 border rounded-md text-xs sm:text-sm min-w-[2.5rem] ${
                          page === pagination.current_page
                            ? 'bg-blue-600 text-white border-blue-600'
                            : page === '...'
                            ? 'border-gray-300 text-gray-400 cursor-default'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handlePageChange(pagination.current_page + 1)}
                    disabled={pagination.current_page === pagination.last_page}
                    className="px-3 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 whitespace-nowrap"
                  >
                    Next
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.last_page)}
                    disabled={pagination.current_page === pagination.last_page}
                    className="px-2 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 min-w-[2.5rem]"
                    title="Last page"
                  >
                    »»
                  </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 opacity-60">
                  <button
                    disabled
                    className="px-2 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed min-w-[2.5rem]"
                    title="First page"
                  >
                    ««
                  </button>
                  <button
                    disabled
                    className="px-3 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Prev
                  </button>
                  <button
                    disabled
                    className="px-3 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm bg-blue-600 text-white border-blue-600 min-w-[2.5rem]"
                  >
                    1
                  </button>
                  <button
                    disabled
                    className="px-3 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Next
                  </button>
                  <button
                    disabled
                    className="px-2 py-1.5 border border-gray-300 rounded-md text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed min-w-[2.5rem]"
                    title="Last page"
                  >
                    »»
                  </button>
                  </div>
                )}
              </div>
            )}
      </div>
    </div>
  );
};

export default ShiftsList;
