import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rotaAPI } from '../../services/api/rota';
import { format } from 'date-fns';
import AssignShiftModal from './AssignShiftModal';
import CalendarView from './CalendarView';
import { formatTimeRange } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';
import { 
  FaCalendarAlt, 
  FaUser, 
  FaClock, 
  FaEdit, 
  FaTrash, 
  FaPlus,
  FaCalendar,
  FaTable,
  FaStickyNote,
  FaBriefcase
} from 'react-icons/fa';

const RotaView = () => {
  const settings = useSettings();
  const navigate = useNavigate();
  
  // Load persisted state from localStorage
  const loadPersistedState = () => {
    const savedDate = localStorage.getItem('rota_selectedDate');
    const savedViewMode = localStorage.getItem('rota_viewMode');
    
    return {
      selectedDate: savedDate || new Date().toISOString().split('T')[0],
      viewMode: savedViewMode || 'table',
    };
  };

  const persistedState = loadPersistedState();
  const [rotas, setRotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(persistedState.selectedDate);
  const [pagination, setPagination] = useState({ current_page: 1, per_page: 10, total: 0, last_page: 1 });
  const [showModal, setShowModal] = useState(false);
  const [selectedRota, setSelectedRota] = useState(null);
  const [viewMode, setViewMode] = useState(persistedState.viewMode); // 'table' or 'calendar'
  const [allRotas, setAllRotas] = useState([]); // For calendar view

  // Persist selectedDate to localStorage
  useEffect(() => {
    localStorage.setItem('rota_selectedDate', selectedDate);
  }, [selectedDate]);

  // Persist viewMode to localStorage
  useEffect(() => {
    localStorage.setItem('rota_viewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    fetchRotas();
  }, [selectedDate, pagination.current_page, pagination.per_page]);

  const fetchRotas = async () => {
    try {
      setLoading(true);
      const response = await rotaAPI.getAll({ 
        date: selectedDate,
        per_page: pagination.per_page,
        page: pagination.current_page,
      });
      // Handle paginated response - Laravel Resource collections return: { data: [...], links: {...}, meta: { current_page, total, etc } }
      if (response.data) {
        const rotasData = response.data.data || [];
        const meta = response.data.meta || {};
        
        setRotas(rotasData);
        setPagination({
          current_page: meta.current_page || 1,
          per_page: meta.per_page || 10,
          total: meta.total || 0,
          last_page: meta.last_page || 1,
        });
      }
    } catch (err) {
      setError('Failed to fetch rota assignments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedRota(null);
    setShowModal(true);
  };

  const handleEdit = (rota) => {
    setSelectedRota(rota);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this assignment?')) {
      return;
    }

    try {
      await rotaAPI.delete(id);
      fetchRotas();
      // Refresh calendar view if active
      if (viewMode === 'calendar') {
        fetchAllRotas();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove assignment');
    }
  };

  const handleFormSuccess = () => {
    fetchRotas();
    // Refresh calendar view if active
    if (viewMode === 'calendar') {
      fetchAllRotas();
    }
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

  // Fetch all rotas for calendar view (without pagination)
  const fetchAllRotas = async () => {
    try {
      const response = await rotaAPI.getAll({ 
        per_page: 1000, // Get all rotas for calendar view
      });
      if (response.data) {
        setAllRotas(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch all rotas:', err);
    }
  };

  useEffect(() => {
    if (viewMode === 'calendar') {
      fetchAllRotas();
    }
  }, [viewMode]);

  if (loading) return <div className="text-center py-8">Loading rota...</div>;
  if (error) return <div className="text-red-600 py-8">{error}</div>;

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setPagination({ ...pagination, current_page: 1 });
    localStorage.setItem('rota_selectedDate', date);
  };

  return (
    <div className="pt-2 pb-4 sm:py-6">
      {showModal && (
        <AssignShiftModal
          rota={selectedRota}
          onClose={() => setShowModal(false)}
          onSuccess={handleFormSuccess}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4">
            <h2 className="text-lg sm:text-xl font-medium text-gray-900 flex items-center gap-2">
              <FaCalendarAlt className="text-blue-600" />
              Rota View
            </h2>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto sm:items-center">
              <div className="relative flex items-center w-full sm:w-auto">
                <FaCalendar className="absolute left-3 text-gray-400 z-10" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    setSelectedDate(newDate);
                    setPagination({ ...pagination, current_page: 1 });
                    localStorage.setItem('rota_selectedDate', newDate);
                  }}
                  className="w-full sm:w-auto pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => {
                    setViewMode('table');
                    localStorage.setItem('rota_viewMode', 'table');
                  }}
                  className={`flex-1 sm:flex-initial px-3 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 ${
                    viewMode === 'table'
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                  }`}
                  title="Table View"
                >
                  <FaTable />
                  <span className="hidden sm:inline">Table</span>
                </button>
                <button
                  onClick={() => {
                    setViewMode('calendar');
                    localStorage.setItem('rota_viewMode', 'calendar');
                  }}
                  className={`flex-1 sm:flex-initial px-3 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 ${
                    viewMode === 'calendar'
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                  }`}
                  title="Calendar View"
                >
                  <FaCalendarAlt />
                  <span className="hidden sm:inline">Calendar</span>
                </button>
              </div>
              {viewMode === 'table' && (
                <button
                  onClick={handleCreate}
                  className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium whitespace-nowrap flex items-center justify-center gap-2"
                >
                  <FaPlus />
                  Assign Shift
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Calendar View */}
        {viewMode === 'calendar' ? (
          <div className="bg-gray-50 rounded-lg p-4">
            <CalendarView
              rotas={allRotas}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              onCreateShift={handleCreate}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="overflow-x-auto">
                <div className="inline-block min-w-full align-middle">
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg bg-white">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                              <FaUser className="text-gray-400" />
                              Employee
                            </div>
                          </th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                              <FaBriefcase className="text-gray-400" />
                              Shift
                            </div>
                          </th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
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
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                            <div className="flex items-center gap-2">
                              <FaStickyNote className="text-gray-400" />
                              Notes
                            </div>
                          </th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {rotas.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="px-4 sm:px-6 py-8 text-center text-sm text-gray-500">
                              No rota assignments found for this date
                            </td>
                          </tr>
                        ) : (
                          rotas.map((rota) => (
                            <tr key={rota.id} className="hover:bg-gray-50">
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                <div className="flex flex-col">
                                  <button
                                    onClick={() => rota.employee?.id && navigate(`/employee/${rota.employee.id}`)}
                                    className="text-left hover:text-blue-600 hover:underline cursor-pointer"
                                  >
                                    {rota.employee?.name}
                                  </button>
                                  <span className="text-xs text-gray-500 sm:hidden">
                                    {rota.shift?.date && format(new Date(rota.shift.date), 'MMM dd, yyyy')}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <button
                                  onClick={() => rota.shift?.id && navigate(`/shift/${rota.shift.id}`)}
                                  className="text-left hover:text-blue-600 hover:underline cursor-pointer"
                                >
                                  {rota.shift?.title}
                                </button>
                              </td>
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                                {rota.shift?.date && format(new Date(rota.shift.date), 'MMM dd, yyyy')}
                              </td>
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {rota.shift?.start_time && rota.shift?.end_time 
                                  ? (rota.shift?.start_time_formatted && rota.shift?.end_time_formatted
                                  ? `${rota.shift.start_time_formatted} - ${rota.shift.end_time_formatted}`
                                  : formatTimeRange(rota.shift.start_time, rota.shift.end_time, settings))
                                  : `${rota.shift?.start_time || ''} - ${rota.shift?.end_time || ''}`
                                }
                              </td>
                              <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                                <div className="max-w-xs truncate">{rota.notes || '-'}</div>
                              </td>
                              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                  <button
                                    onClick={() => handleEdit(rota)}
                                    className="text-blue-600 hover:text-blue-900 font-medium flex items-center gap-1.5 hover:underline"
                                    title="Edit assignment"
                                  >
                                    <FaEdit className="text-sm" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    onClick={() => handleDelete(rota.id)}
                                    className="text-red-600 hover:text-red-900 font-medium flex items-center gap-1.5 hover:underline"
                                    title="Remove assignment"
                                  >
                                    <FaTrash className="text-sm" />
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Pagination - Only show in table view */}
              {pagination.total > 0 && (
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                  Showing {((pagination.current_page - 1) * pagination.per_page) + 1} to{' '}
                  {Math.min(pagination.current_page * pagination.per_page, pagination.total)} of{' '}
                  {pagination.total} results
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
              {pagination.last_page > 1 && (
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
              )}
            </div>
              )}
            </div>
            </>
          )}
      </div>
    </div>
  );
};

export default RotaView;
