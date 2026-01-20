import { useState, useEffect } from 'react';
import { hoursLimitsAPI } from '../../services/api/hoursLimits';
import { settingsAPI } from '../../services/api/settings';
import { FaEdit, FaTrash, FaPlus, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';

const EmployeeHoursLimits = ({ employeeId }) => {
  const [limits, setLimits] = useState([]);
  const [globalDefaults, setGlobalDefaults] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingLimit, setEditingLimit] = useState(null);
  const [formData, setFormData] = useState({
    limit_type: 'total',
    limit_value: '',
    enabled: true,
  });

  useEffect(() => {
    if (employeeId) {
      loadLimits();
      loadGlobalDefaults();
    } else {
      setLimits([]);
      setError('');
    }
  }, [employeeId]);

  const loadLimits = async () => {
    if (!employeeId) {
      setLimits([]);
      setError('');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await hoursLimitsAPI.getForEmployee(employeeId);
      // Laravel Resource collections return { data: [...] }
      const limitsData = response.data?.data || [];
      setLimits(Array.isArray(limitsData) ? limitsData : []);
    } catch (err) {
      // Only show error if it's not a 404 (employee might not have limits yet)
      if (err.response?.status === 404) {
        setLimits([]);
        setError('');
      } else {
        const errorMessage = err.response?.data?.message || err.message || 'Failed to load hours limits';
        setError(errorMessage);
        console.error('Error loading limits:', err);
        // Set empty array on error so UI doesn't break
        setLimits([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadGlobalDefaults = async () => {
    try {
      // First try to get global limits from employee_hours_limits table
      const globalLimitsResponse = await hoursLimitsAPI.getGlobal();
      const globalLimitsData = globalLimitsResponse.data?.data || [];
      
      // Build defaults from global limits table
      const defaultsFromLimits = {};
      globalLimitsData.forEach(limit => {
        if (limit.enabled) {
          defaultsFromLimits[limit.limit_type] = parseFloat(limit.limit_value);
        }
      });
      
      // Fall back to settings if no global limits exist
      const response = await settingsAPI.getSettings();
      const data = response.data.data || response.data;
      
      setGlobalDefaults({
        total: defaultsFromLimits.total ?? data.hours_limit_total_default,
        year: defaultsFromLimits.year ?? data.hours_limit_year_default,
        month: defaultsFromLimits.month ?? data.hours_limit_month_default,
        week: defaultsFromLimits.week ?? data.hours_limit_week_default,
        day: defaultsFromLimits.day ?? data.hours_limit_day_default,
      });
    } catch (err) {
      console.error('Error loading global defaults:', err);
      // Fallback to settings only
      try {
        const response = await settingsAPI.getSettings();
        const data = response.data.data || response.data;
        setGlobalDefaults({
          total: data.hours_limit_total_default,
          year: data.hours_limit_year_default,
          month: data.hours_limit_month_default,
          week: data.hours_limit_week_default,
          day: data.hours_limit_day_default,
        });
      } catch (settingsErr) {
        console.error('Error loading settings defaults:', settingsErr);
      }
    }
  };

  const getEffectiveLimit = (limitType) => {
    const employeeLimit = limits.find(l => l.limit_type === limitType && l.enabled);
    if (employeeLimit) {
      return { value: employeeLimit.limit_value, source: 'employee', id: employeeLimit.id };
    }
    const globalValue = globalDefaults[limitType];
    if (globalValue !== null && globalValue !== undefined) {
      return { value: globalValue, source: 'global' };
    }
    return null;
  };

  const handleEdit = (limit) => {
    setEditingLimit(limit);
    setFormData({
      limit_type: limit.limit_type,
      limit_value: limit.limit_value,
      enabled: limit.enabled,
    });
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditingLimit(null);
    setFormData({
      limit_type: 'total',
      limit_value: '',
      enabled: true,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate required fields
    if (!formData.limit_value || formData.limit_value === '') {
      setError('Please enter a limit value');
      return;
    }

    if (!employeeId && !editingLimit) {
      setError('Employee ID is required');
      return;
    }

    try {
      // Check if editingLimit has an id (existing limit) or not (new override)
      if (editingLimit && editingLimit.id) {
        // Update: only send fields that can be updated
        const updateData = {
          limit_value: parseFloat(formData.limit_value),
          enabled: formData.enabled,
        };
        await hoursLimitsAPI.update(editingLimit.id, updateData);
      } else {
        // Create: send all required fields (new limit or override)
        const createData = {
          employee_id: employeeId ? parseInt(employeeId) : null,
          limit_type: formData.limit_type,
          limit_value: parseFloat(formData.limit_value),
          enabled: formData.enabled !== undefined ? formData.enabled : true,
        };
        await hoursLimitsAPI.create(createData);
      }

      await loadLimits();
      await loadGlobalDefaults(); // Reload global defaults to reflect changes
      setShowForm(false);
      setEditingLimit(null);
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          (err.response?.data?.errors ? 
                            Object.values(err.response.data.errors).flat().join(', ') : 
                            'Failed to save limit');
      setError(errorMessage);
      console.error('Error saving limit:', err.response?.data || err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this limit?')) {
      return;
    }

    try {
      await hoursLimitsAPI.delete(id);
      await loadLimits();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete limit');
    }
  };

  const limitTypes = [
    { value: 'total', label: 'Total', description: 'Maximum total hours (lifetime)' },
    { value: 'year', label: 'Annual', description: 'Maximum hours per year' },
    { value: 'month', label: 'Monthly', description: 'Maximum hours per month' },
    { value: 'week', label: 'Weekly', description: 'Maximum hours per week' },
    { value: 'day', label: 'Daily', description: 'Maximum hours per day' },
  ];

  if (loading) {
    return (
      <div>
        <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-4">
          <FaClock className="h-5 w-5 text-blue-600" />
          Hours Limits
        </h3>
        <div className="text-center py-4 text-sm text-gray-500">Loading limits...</div>
      </div>
    );
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
          <FaClock className="h-5 w-5 text-blue-600" />
          Hours Limits
        </h3>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleCreate();
          }}
          className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
        >
          <FaPlus className="h-3 w-3" />
          Add Limit
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
          <div className="flex items-start gap-2">
            <svg className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="font-medium">Error loading hours limits</p>
              <p className="text-xs mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Limits Display */}
      <div className="space-y-3">
        {limitTypes.map((type) => {
          const effectiveLimit = getEffectiveLimit(type.value);
          const employeeLimit = limits.find(l => l.limit_type === type.value);

          return (
            <div key={type.value} className="bg-gray-50 rounded-md p-4 border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900">{type.label}</h4>
                    {effectiveLimit && (
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                          effectiveLimit.source === 'employee'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {effectiveLimit.source === 'employee' ? 'Custom' : 'Global'}
                      </span>
                    )}
                    {effectiveLimit && (
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                          effectiveLimit.source === 'employee' && !employeeLimit?.enabled
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {effectiveLimit.source === 'employee' && !employeeLimit?.enabled ? (
                          <span className="flex items-center gap-1">
                            <FaTimesCircle className="h-3 w-3" />
                            Disabled
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <FaCheckCircle className="h-3 w-3" />
                            Enabled
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{type.description}</p>
                  {effectiveLimit ? (
                    <p className="text-sm font-semibold text-gray-900">
                      Limit: {parseFloat(effectiveLimit.value).toFixed(2)} hours
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No limit configured</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {employeeLimit && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(employeeLimit);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                        title="Edit limit"
                      >
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(employeeLimit.id);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                        title="Delete limit"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {!employeeLimit && effectiveLimit && effectiveLimit.source === 'global' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit({
                          limit_type: type.value,
                          limit_value: effectiveLimit.value,
                          enabled: true,
                        });
                      }}
                      className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-md border border-blue-300"
                      title="Override global limit"
                    >
                      Override
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-[60] flex items-center justify-center p-4"
          onClick={(e) => {
            // Close modal when clicking backdrop
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setEditingLimit(null);
              setError('');
            }
          }}
        >
          <div 
            className="relative bg-white rounded-lg shadow-lg max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingLimit && editingLimit.id ? 'Edit Hours Limit' : editingLimit ? 'Override Global Limit' : 'Add Hours Limit'}
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
                {error}
              </div>
            )}

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSubmit(e);
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Limit Type
                  </label>
                  <select
                    value={formData.limit_type}
                    onChange={(e) => setFormData({ ...formData, limit_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    disabled={!!editingLimit} // Disable when editing existing or overriding global
                  >
                    {limitTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label} - {type.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Limit Value (hours)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={formData.limit_value}
                    onChange={(e) =>
                      setFormData({ ...formData, limit_value: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Enter limit (e.g., 8.5)"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.enabled}
                    onChange={(e) =>
                      setFormData({ ...formData, enabled: e.target.checked })
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">Enabled</label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingLimit(null);
                    setError('');
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                >
                  {editingLimit && editingLimit.id ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeHoursLimits;
