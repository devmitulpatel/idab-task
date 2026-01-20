import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaPowerOff, 
  FaCheckCircle, 
  FaTimesCircle,
  FaUsers,
  FaUser,
  FaEnvelope,
  FaBriefcase,
  FaCircle,
  FaList
} from 'react-icons/fa';
import { employeesAPI } from '../../services/api/employees';
import EmployeeForm from './EmployeeForm';

const EmployeesList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, per_page: 10, total: 0, last_page: 1 });
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, [pagination.current_page, pagination.per_page]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeesAPI.getAll({ per_page: pagination.per_page, page: pagination.current_page });
      // Handle paginated response - Laravel Resource collections return: { data: [...], links: {...}, meta: { current_page, total, etc } }
      if (response.data) {
        const employeesData = response.data.data || [];
        const meta = response.data.meta || {};
        
        setEmployees(employeesData);
        setPagination({
          current_page: meta.current_page || 1,
          per_page: meta.per_page || 10,
          total: meta.total || 0,
          last_page: meta.last_page || 1,
        });
      }
    } catch (err) {
      setError('Failed to fetch employees');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedEmployee(null);
    setShowForm(true);
  };

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
  };

  const handleToggleStatus = async (employee) => {
    const newStatus = employee.status === 'Active' ? 'Inactive' : 'Active';
    const action = employee.status === 'Active' ? 'deactivate' : 'activate';
    
    if (!window.confirm(`Are you sure you want to ${action} this employee?`)) {
      return;
    }

    try {
      await employeesAPI.update(employee.id, { status: newStatus });
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} employee`);
    }
  };

  const handleFormSuccess = () => {
    fetchEmployees();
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

  if (loading) return <div className="text-center py-8">Loading employees...</div>;
  if (error) return <div className="text-red-600 py-8">{error}</div>;

  return (
    <div className="pt-2 pb-4 sm:py-6">
      {showForm && (
        <EmployeeForm
          employee={selectedEmployee}
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4">
            <h2 className="text-lg sm:text-xl font-medium text-gray-900 flex items-center gap-2">
              <FaUsers className="text-blue-600" />
              Employees
            </h2>
            <button
              onClick={handleCreate}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium whitespace-nowrap flex items-center gap-2 justify-center"
            >
              <FaPlus />
              Create Employee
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
                          <FaUser className="text-gray-400" />
                          Name
                        </div>
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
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
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <FaList className="text-gray-400" />
                          Shift Count
                        </div>
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {employees.map((employee) => (
                      <tr
                        key={employee.id}
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(`/employee/${employee.id}`)}
                      >
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <div className="flex flex-col">
                            <span>{employee.name}</span>
                            <span className="text-xs text-gray-500 sm:hidden">{employee.email}</span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                          {employee.email}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.role}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${
                              employee.status === 'Active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {employee.status === 'Active' ? (
                              <FaCheckCircle className="h-3 w-3" />
                            ) : (
                              <FaTimesCircle className="h-3 w-3" />
                            )}
                            <span>{employee.status}</span>
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                          {employee.shift_count || employee.rotas_count || 0}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <button
                              onClick={() => handleEdit(employee)}
                              className="text-blue-600 hover:text-blue-900 font-medium flex items-center gap-1.5 hover:underline"
                              title="Edit employee"
                            >
                              <FaEdit className="text-sm" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleToggleStatus(employee)}
                              className={`font-medium flex items-center gap-1.5 hover:underline ${
                                employee.status === 'Active'
                                  ? 'text-red-600 hover:text-red-900'
                                  : 'text-green-600 hover:text-green-900'
                              }`}
                              title={employee.status === 'Active' ? 'Deactivate employee' : 'Activate employee'}
                            >
                              <FaPowerOff className="text-sm" />
                              <span>{employee.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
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

          {/* Pagination */}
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
      </div>
    </div>
  );
};

export default EmployeesList;
