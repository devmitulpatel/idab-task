import { useState, useEffect, useCallback, useRef } from 'react';
import { FaCalendarAlt } from 'react-icons/fa';
import { rotaAPI } from '../../services/api/rota';
import { employeesAPI } from '../../services/api/employees';
import { shiftsAPI } from '../../services/api/shifts';
import ShiftForm from '../shifts/ShiftForm';
import { formatTimeRange } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';

const AssignShiftModal = ({ rota, onClose, onSuccess }) => {
  const settings = useSettings();
  const [formData, setFormData] = useState({
    employee_id: '',
    shift_id: '',
    notes: '',
  });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingShifts, setLoadingShifts] = useState(true);
  const [error, setError] = useState('');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [existingRotas, setExistingRotas] = useState([]);
  const [overlapWarning, setOverlapWarning] = useState('');
  
  // Ref for date input
  const dateInputRef = useRef(null);

  // Inject CSS to hide native browser icons for date/time inputs
  useEffect(() => {
    const styleId = 'hide-date-time-icons';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        input[type="date"]::-webkit-calendar-picker-indicator,
        input[type="time"]::-webkit-calendar-picker-indicator {
          display: none !important;
          -webkit-appearance: none !important;
          appearance: none !important;
        }
        input[type="date"]::-webkit-inner-spin-button,
        input[type="time"]::-webkit-inner-spin-button {
          display: none !important;
        }
        input[type="date"]::-ms-clear,
        input[type="time"]::-ms-clear {
          display: none !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Function to open date/time picker
  const openPicker = (inputRef) => {
    if (inputRef && inputRef.current) {
      // Modern browsers support showPicker() API
      if (typeof inputRef.current.showPicker === 'function') {
        inputRef.current.showPicker().catch(() => {
          // Fallback to focus if showPicker fails
          inputRef.current.focus();
        });
      } else {
        // Fallback for older browsers
        inputRef.current.focus();
        inputRef.current.click();
      }
    }
  };

  useEffect(() => {
    fetchEmployees();
    if (rota) {
      const employeeName = rota.employee ? `${rota.employee.name} (${rota.employee.role})` : '';
      const shiftDate = rota.shift?.date ? rota.shift.date.split('T')[0] : new Date().toISOString().split('T')[0];
      const employeeId = rota.employee?.id || '';
      setFormData({
        employee_id: employeeId,
        shift_id: rota.shift?.id || '',
        notes: rota.notes || '',
      });
      setSelectedDate(shiftDate);
      setEmployeeSearch(employeeName);
      // Fetch shifts for the rota's date
      fetchShifts(shiftDate);
      // Fetch existing rotas for this employee
      if (employeeId) {
        fetchEmployeeRotas(employeeId);
      }
    } else {
      // Fetch shifts for default date
      const defaultDate = new Date().toISOString().split('T')[0];
      fetchShifts(defaultDate);
    }
  }, [rota]); // Only depend on rota prop

  useEffect(() => {
    // Handle click outside to close dropdown
    const handleClickOutside = (event) => {
      if (!event.target.closest('.employee-search-container')) {
        setShowEmployeeDropdown(false);
      }
    };

    if (showEmployeeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showEmployeeDropdown]);

  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  const fetchEmployees = async (searchTerm = '') => {
    try {
      setLoadingEmployees(true);
      const params = { status: 'Active', per_page: 100 };
      if (searchTerm) {
        params.search = searchTerm;
      }
      const response = await employeesAPI.getAll(params);
      if (response.data.data) {
        setEmployees(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleEmployeeSearchChange = (e) => {
    const value = e.target.value;
    setEmployeeSearch(value);
    
    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // If value is empty or formData has employee_id, clear selection
    if (!value) {
      setFormData({ ...formData, employee_id: '' });
      setExistingRotas([]);
      setOverlapWarning('');
      fetchEmployees();
    } else {
      // Debounce search API call
      const timeout = setTimeout(() => {
        fetchEmployees(value);
      }, 300);
      setSearchTimeout(timeout);
    }
    
    setShowEmployeeDropdown(true);
  };

  const handleEmployeeSelect = async (employee) => {
    setFormData({ ...formData, employee_id: employee.id });
    setEmployeeSearch(`${employee.name} (${employee.role})`);
    setShowEmployeeDropdown(false);
    // Fetch existing rotas for this employee to check overlaps
    await fetchEmployeeRotas(employee.id);
  };

  const fetchEmployeeRotas = async (employeeId) => {
    try {
      const response = await rotaAPI.getAll({ employee_id: employeeId, per_page: 100 });
      if (response.data.data) {
        setExistingRotas(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch employee rotas:', err);
      setExistingRotas([]);
    }
  };

  const fetchShifts = async (date = null) => {
    try {
      setLoadingShifts(true);
      const params = { status: 'Scheduled', per_page: 100 };
      if (date) {
        params.date = date;
      }
      const response = await shiftsAPI.getAll(params);
      if (response.data.data) {
        // Deduplicate shifts by ID to prevent duplicate options
        const uniqueShifts = response.data.data.filter((shift, index, self) =>
          index === self.findIndex(s => s.id === shift.id)
        );
        setShifts(uniqueShifts);
      }
    } catch (err) {
      console.error('Failed to fetch shifts:', err);
    } finally {
      setLoadingShifts(false);
    }
  };

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    // Reset shift selection when date changes
    setFormData({ ...formData, shift_id: '' });
    setOverlapWarning('');
    // Fetch shifts for the selected date
    fetchShifts(newDate);
  };

  // Check if a shift is already assigned to the employee for the selected date
  const isShiftAlreadyAssigned = useCallback((shiftId) => {
    if (!formData.employee_id || !selectedDate) return false;

    const rotasToCheck = rota 
      ? existingRotas.filter(r => r.id !== rota.id)
      : existingRotas;

    for (const rotaItem of rotasToCheck) {
      const existingShift = rotaItem.shift;
      if (!existingShift) continue;

      // Check if it's the same shift on the same date
      const existingShiftDate = new Date(existingShift.date);
      const selectedShiftDate = new Date(selectedDate);
      if (existingShiftDate.toDateString() === selectedShiftDate.toDateString() && 
          existingShift.id === shiftId) {
        return true;
      }
    }
    return false;
  }, [formData.employee_id, selectedDate, existingRotas, rota]);

  // Check if a shift overlaps with existing assignments
  const doesShiftOverlap = useCallback((shift) => {
    if (!formData.employee_id || !selectedDate || !shift) return false;

    const selectedDateObj = new Date(selectedDate);
    const [startHours, startMinutes] = shift.start_time.split(':').map(Number);
    const [endHours, endMinutes] = shift.end_time.split(':').map(Number);
    
    const selectedStart = new Date(selectedDateObj);
    selectedStart.setHours(startHours, startMinutes, 0, 0);
    
    const selectedEnd = new Date(selectedDateObj);
    selectedEnd.setHours(endHours, endMinutes, 0, 0);
    
    // Handle end time that crosses midnight
    if (selectedEnd <= selectedStart) {
      selectedEnd.setDate(selectedEnd.getDate() + 1);
    }

    // Check against existing rotas (excluding current rota if updating)
    const rotasToCheck = rota 
      ? existingRotas.filter(r => r.id !== rota.id)
      : existingRotas;

    for (const rotaItem of rotasToCheck) {
      const existingShift = rotaItem.shift;
      if (!existingShift) continue;

      // Only check shifts on the same date
      const existingShiftDate = new Date(existingShift.date);
      const selectedShiftDate = new Date(selectedDate);
      if (existingShiftDate.toDateString() !== selectedShiftDate.toDateString()) {
        continue;
      }

      // Parse existing shift times
      const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
      const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
      
      const existingStart = new Date(existingShiftDate);
      existingStart.setHours(existingStartHours, existingStartMinutes, 0, 0);
      
      const existingEnd = new Date(existingShiftDate);
      existingEnd.setHours(existingEndHours, existingEndMinutes, 0, 0);
      
      // Handle end time that crosses midnight
      if (existingEnd <= existingStart) {
        existingEnd.setDate(existingEnd.getDate() + 1);
      }

      // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
      if (existingStart < selectedEnd && existingEnd > selectedStart) {
        return true;
      }
    }

    return false;
  }, [formData.employee_id, selectedDate, existingRotas, rota]);

  const checkOverlap = useCallback(() => {
    if (!formData.employee_id || !formData.shift_id || !selectedDate) {
      setOverlapWarning('');
      return;
    }

    const selectedShift = shifts.find(s => s.id === parseInt(formData.shift_id));
    if (!selectedShift) {
      setOverlapWarning('');
      return;
    }

    // Check if shift is already assigned
    if (isShiftAlreadyAssigned(selectedShift.id)) {
      setOverlapWarning('⚠️ Warning: This shift is already assigned to this employee on this date.');
      return;
    }

    // Check for time overlap
    if (doesShiftOverlap(selectedShift)) {
      // Find the overlapping shift for the message
      const overlappingRota = existingRotas.find(r => {
        const existingShift = r.shift;
        if (!existingShift) return false;
        
        const existingShiftDate = new Date(existingShift.date);
        const selectedShiftDate = new Date(selectedDate);
        if (existingShiftDate.toDateString() !== selectedShiftDate.toDateString()) {
          return false;
        }

        const selectedDateObj = new Date(selectedDate);
        const [startHours, startMinutes] = selectedShift.start_time.split(':').map(Number);
        const [endHours, endMinutes] = selectedShift.end_time.split(':').map(Number);
        
        const selectedStart = new Date(selectedDateObj);
        selectedStart.setHours(startHours, startMinutes, 0, 0);
        
        const selectedEnd = new Date(selectedDateObj);
        selectedEnd.setHours(endHours, endMinutes, 0, 0);
        
        if (selectedEnd <= selectedStart) {
          selectedEnd.setDate(selectedEnd.getDate() + 1);
        }

        const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
        const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
        
        const existingStart = new Date(existingShiftDate);
        existingStart.setHours(existingStartHours, existingStartMinutes, 0, 0);
        
        const existingEnd = new Date(existingShiftDate);
        existingEnd.setHours(existingEndHours, existingEndMinutes, 0, 0);
        
        if (existingEnd <= existingStart) {
          existingEnd.setDate(existingEnd.getDate() + 1);
        }

        return existingStart < selectedEnd && existingEnd > selectedStart;
      });

      if (overlappingRota && overlappingRota.shift) {
        const existingShift = overlappingRota.shift;
        const existingTimeRange = existingShift.start_time_formatted && existingShift.end_time_formatted
          ? `${existingShift.start_time_formatted} - ${existingShift.end_time_formatted}`
          : formatTimeRange(existingShift.start_time, existingShift.end_time, settings);
        setOverlapWarning(
          `⚠️ Warning: This shift overlaps with an existing shift (${existingShift.title}: ${existingTimeRange}) for this employee.`
        );
      } else {
        setOverlapWarning('⚠️ Warning: This shift overlaps with an existing shift for this employee.');
      }
      return;
    }

    setOverlapWarning('');
  }, [formData.employee_id, formData.shift_id, selectedDate, existingRotas, shifts, isShiftAlreadyAssigned, doesShiftOverlap, settings]);

  // Check for overlaps when shift or employee changes
  useEffect(() => {
    if (formData.employee_id && formData.shift_id && selectedDate) {
      checkOverlap();
    } else {
      setOverlapWarning('');
    }
  }, [formData.employee_id, formData.shift_id, selectedDate, existingRotas, shifts, checkOverlap]);

  // Fetch existing rotas when employee or date changes
  useEffect(() => {
    if (formData.employee_id && selectedDate) {
      fetchEmployeeRotas(formData.employee_id);
    } else {
      setExistingRotas([]);
      setOverlapWarning('');
    }
  }, [formData.employee_id, selectedDate]);

  const handleShiftFormSuccess = async () => {
    // Close shift form
    setShowShiftForm(false);
    // Fetch shifts again to get the newly created shift
    await fetchShifts(selectedDate);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Frontend validation
    if (!formData.employee_id) {
      setError('Please select an employee');
      return;
    }

    if (!formData.shift_id) {
      setError('Please select a shift');
      return;
    }

    // Check for overlaps before submitting
    if (overlapWarning) {
      setError('Cannot assign overlapping shifts. Please select a different shift.');
      return;
    }

    // Additional validation: check if shift is already assigned
    const selectedShift = shifts.find(s => s.id === parseInt(formData.shift_id));
    if (selectedShift && isShiftAlreadyAssigned(selectedShift.id)) {
      setError('This shift is already assigned to this employee on this date.');
      return;
    }

    // Additional validation: check for time overlap
    if (selectedShift && doesShiftOverlap(selectedShift)) {
      setError('This shift overlaps with an existing shift for this employee.');
      return;
    }
    
    setLoading(true);

    try {
      if (rota) {
        await rotaAPI.update(rota.id, formData);
      } else {
        await rotaAPI.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to assign employee to shift';
      
      // Check for hours limit violations
      if (err.response?.data?.hours_limit_check) {
        const hoursLimitCheck = err.response.data.hours_limit_check;
        if (hoursLimitCheck.violations && hoursLimitCheck.violations.length > 0) {
          const violationMessages = hoursLimitCheck.violations.map(v => v.message).join(', ');
          setError(`Hours limit violation: ${violationMessages}`);
        } else {
          setError(errorMessage);
        }
      } else if (err.response?.data?.limit_check) {
        // Check for shift limit violations
        const limitCheck = err.response.data.limit_check;
        if (limitCheck.violations && limitCheck.violations.length > 0) {
          const violationMessages = limitCheck.violations.map(v => v.message).join(', ');
          setError(`Shift limit violation: ${violationMessages}`);
        } else {
          setError(errorMessage);
        }
      } else if (err.response?.data?.hours_check) {
        // Check for legacy hours limit violation (backward compatibility)
        const hoursCheck = err.response.data.hours_check;
        setError(`Weekly hours limit exceeded. Current: ${hoursCheck.current_hours}h, New: ${hoursCheck.new_hours}h, Total: ${hoursCheck.total_hours}h, Limit: ${hoursCheck.limit}h`);
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-md mx-auto my-4 sm:my-8 p-4 sm:p-6 border shadow-lg rounded-md bg-white">
        <div>
          <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-4">
            {rota ? 'Update Rota Assignment' : 'Assign Employee to Shift'}
          </h3>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {overlapWarning && (
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-800 rounded">
              {overlapWarning}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4 relative employee-search-container">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={employeeSearch}
                  onChange={handleEmployeeSearchChange}
                  onFocus={() => setShowEmployeeDropdown(true)}
                  placeholder="Search employee by name, email, or role..."
                  className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  disabled={loadingEmployees}
                />
                {loadingEmployees && (
                  <div className="absolute right-3 top-2.5">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  </div>
                )}
                {showEmployeeDropdown && employees.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {employees.map((emp) => (
                      <div
                        key={emp.id}
                        onClick={() => handleEmployeeSelect(emp)}
                        className={`px-4 py-2 cursor-pointer hover:bg-blue-50 ${
                          formData.employee_id === emp.id ? 'bg-blue-100' : ''
                        }`}
                      >
                        <div className="font-medium text-gray-900">{emp.name}</div>
                        <div className="text-sm text-gray-500">{emp.email} • {emp.role}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <div className="relative">
                <input
                  ref={dateInputRef}
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={handleDateChange}
                  onClick={() => openPicker(dateInputRef)}
                  className="w-full px-3 py-2.5 sm:py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                  style={{
                    WebkitAppearance: 'none',
                    MozAppearance: 'textfield'
                  }}
                />
                <button
                  type="button"
                  onClick={() => openPicker(dateInputRef)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10"
                >
                  <FaCalendarAlt className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Shift *
              </label>
              <select
                required
                value={formData.shift_id}
                onChange={(e) => setFormData({ ...formData, shift_id: e.target.value })}
                className={`w-full px-3 py-2.5 sm:py-2 border rounded-md focus:outline-none focus:ring-2 text-sm ${
                  overlapWarning 
                    ? 'border-red-300 focus:ring-red-500 bg-red-50' 
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                disabled={loadingShifts || !selectedDate}
              >
                <option value="">
                  {loadingShifts ? 'Loading shifts...' : !selectedDate ? 'Please select a date first' : 'Select shift...'}
                </option>
                {shifts.map((shift) => {
                  const isAssigned = formData.employee_id && isShiftAlreadyAssigned(shift.id);
                  const hasOverlap = formData.employee_id && doesShiftOverlap(shift);
                  const isDisabled = isAssigned || hasOverlap;
                  
                  return (
                    <option 
                      key={shift.id} 
                      value={shift.id}
                      disabled={isDisabled}
                      style={isDisabled ? { color: '#9CA3AF', fontStyle: 'italic' } : {}}
                    >
                      {shift.title} ({shift.start_time_formatted && shift.end_time_formatted
                        ? `${shift.start_time_formatted} - ${shift.end_time_formatted}`
                        : formatTimeRange(shift.start_time, shift.end_time, settings)})
                      {isAssigned ? ' - Already Assigned' : hasOverlap ? ' - Overlaps' : ''}
                    </option>
                  );
                })}
              </select>
              {formData.employee_id && selectedDate && !loadingShifts && (
                <p className="mt-1 text-xs text-gray-600">
                  {shifts.filter(s => isShiftAlreadyAssigned(s.id) || doesShiftOverlap(s)).length > 0 && (
                    <span className="text-amber-600">
                      Some shifts are disabled because they are already assigned or overlap with existing assignments.
                    </span>
                  )}
                </p>
              )}
              {!loadingShifts && selectedDate && shifts.length === 0 && (
                <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-sm text-gray-600 mb-2">No shifts available for this date</p>
                  <button
                    type="button"
                    onClick={() => setShowShiftForm(true)}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    + Create a shift for this date
                  </button>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-y"
                placeholder="Add any notes about this assignment..."
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:space-x-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || loadingEmployees || loadingShifts || !!overlapWarning}
                className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                {loading ? 'Saving...' : rota ? 'Update' : 'Assign'}
              </button>
            </div>
          </form>
        </div>
      </div>
      {showShiftForm && (
        <ShiftForm
          shift={null}
          initialDate={selectedDate}
          onClose={() => setShowShiftForm(false)}
          onSuccess={handleShiftFormSuccess}
        />
      )}
    </div>
  );
};

export default AssignShiftModal;
