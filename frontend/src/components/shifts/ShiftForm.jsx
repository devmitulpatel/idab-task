import { useState, useEffect, useCallback, useRef } from 'react';
import { FaSave, FaTimes, FaCopy, FaCalendarAlt, FaClock } from 'react-icons/fa';
import { shiftsAPI } from '../../services/api/shifts';
import { formatTo12Hour, formatTime } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';
import TimeInput from '../shared/TimeInput';

const ShiftForm = ({ shift, onClose, onSuccess, initialDate }) => {
  const settings = useSettings();
  const [formData, setFormData] = useState({
    title: '',
    date: initialDate || new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '17:00',
    status: 'Scheduled',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [overlapWarning, setOverlapWarning] = useState('');
  const [existingShifts, setExistingShifts] = useState([]);
  const [availableTimeRanges, setAvailableTimeRanges] = useState([]);
  const [timeHelper, setTimeHelper] = useState('');
  const [copyDate, setCopyDate] = useState('');
  
  // Refs for date input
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

  useEffect(() => {
    if (initialDate && !shift) {
      setFormData(prev => ({ ...prev, date: initialDate }));
    }
  }, [initialDate, shift]);

  useEffect(() => {
    if (shift) {
      // Convert HH:mm:ss to HH:mm for time inputs
      const formatTimeForInput = (timeStr) => {
        if (!timeStr) return '09:00';
        return timeStr.split(':').slice(0, 2).join(':');
      };

      setFormData({
        title: shift.title || '',
        date: shift.date ? shift.date.split('T')[0] : new Date().toISOString().split('T')[0],
        start_time: formatTimeForInput(shift.start_time) || '09:00',
        end_time: formatTimeForInput(shift.end_time) || '17:00',
        status: shift.status || 'Scheduled',
      });
    }
  }, [shift]);

  // Fetch existing shifts for the selected date (all statuses)
  useEffect(() => {
    const fetchExistingShifts = async () => {
      if (formData.date) {
        try {
          // Fetch all shifts for the date regardless of status
          const response = await shiftsAPI.getAll({ date: formData.date, per_page: 100 });
          if (response.data.data) {
            // Filter out the current shift if editing
            const shifts = shift 
              ? response.data.data.filter(s => s.id !== shift.id)
              : response.data.data;
            setExistingShifts(shifts);
          }
        } catch (err) {
          console.error('Failed to fetch existing shifts:', err);
          setExistingShifts([]);
        }
      } else {
        setExistingShifts([]);
      }
    };

    fetchExistingShifts();
  }, [formData.date, shift]);

  // Check for overlaps (all statuses)
  const checkOverlap = useCallback(() => {
    if (!formData.date || !formData.start_time || !formData.end_time) {
      setOverlapWarning('');
      return;
    }

    // Parse times
    const formatTimeForComparison = (timeStr) => {
      if (!timeStr) return null;
      const parts = timeStr.split(':');
      if (parts.length === 2) {
        return timeStr + ':00'; // HH:mm -> HH:mm:ss
      }
      return timeStr;
    };

    const selectedStartTime = formatTimeForComparison(formData.start_time);
    const selectedEndTime = formatTimeForComparison(formData.end_time);

    if (!selectedStartTime || !selectedEndTime) {
      setOverlapWarning('');
      return;
    }

    // Convert times to Date objects for comparison
    const selectedDate = new Date(formData.date);
    const [startHours, startMinutes] = selectedStartTime.split(':').map(Number);
    const [endHours, endMinutes] = selectedEndTime.split(':').map(Number);
    
    const selectedStart = new Date(selectedDate);
    selectedStart.setHours(startHours, startMinutes || 0, 0, 0);
    
    const selectedEnd = new Date(selectedDate);
    selectedEnd.setHours(endHours, endMinutes || 0, 0, 0);
    
    // Handle end time that crosses midnight
    if (selectedEnd <= selectedStart) {
      selectedEnd.setDate(selectedEnd.getDate() + 1);
    }

    // Check against existing shifts - skip current shift if editing
    for (const existingShift of existingShifts) {
      if (!existingShift.start_time || !existingShift.end_time) continue;

      // Skip the current shift if we're editing (to allow keeping same times)
      if (shift && existingShift.id === shift.id) continue;

      // Parse existing shift times
      const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
      const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
      
      const existingStart = new Date(selectedDate);
      existingStart.setHours(existingStartHours, existingStartMinutes || 0, 0, 0);
      
      const existingEnd = new Date(selectedDate);
      existingEnd.setHours(existingEndHours, existingEndMinutes || 0, 0, 0);
      
      // Handle end time that crosses midnight
      if (existingEnd <= existingStart) {
        existingEnd.setDate(existingEnd.getDate() + 1);
      }

      // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
      // Using strict inequality allows adjacent shifts (one ends exactly when another starts)
      if (existingStart < selectedEnd && existingEnd > selectedStart) {
        // Format times according to global settings
        const existingStartFormatted = formatTime(existingShift.start_time ? existingShift.start_time.substring(0, 5) : '', settings);
        const existingEndFormatted = formatTime(existingShift.end_time ? existingShift.end_time.substring(0, 5) : '', settings);
        const statusLabel = existingShift.status || 'Scheduled';
        setOverlapWarning(
          `⚠️ Warning: This shift overlaps with an existing ${statusLabel.toLowerCase()} shift "${existingShift.title}" (${existingStartFormatted} - ${existingEndFormatted}) on this date.`
        );
        return;
      }
    }

    setOverlapWarning('');
  }, [formData.date, formData.start_time, formData.end_time, existingShifts]);

  // Check for overlaps when relevant fields change
  useEffect(() => {
    checkOverlap();
  }, [checkOverlap]);

  // Calculate available time ranges based on existing shifts (all statuses)
  useEffect(() => {
    if (!formData.date) {
      setAvailableTimeRanges([]);
      setTimeHelper('');
      return;
    }

    const calculateAvailableRanges = () => {
      // Helper function to convert time to minutes
      const timeToMinutes = (t) => {
        const [hours, minutes] = t.split(':').map(Number);
        return hours * 60 + minutes;
      };
      
      // Parse existing shifts into time ranges
      const blockedRanges = existingShifts
        .map(s => ({
          start: s.start_time ? s.start_time.substring(0, 5) : null, // HH:mm format
          end: s.end_time ? s.end_time.substring(0, 5) : null,
        }))
        .filter(r => r.start && r.end)
        .sort((a, b) => a.start.localeCompare(b.start));

      // Calculate available ranges (gaps between blocked ranges)
      const available = [];
      
      // If no existing shifts, all day is available
      if (blockedRanges.length === 0) {
        available.push({ start: '00:00', end: '23:59' });
      } else {
        // Start from beginning of day
        let currentTime = '00:00';
        
        for (const blocked of blockedRanges) {
          // If there's a gap before this blocked range, add it as available
          // Only add if there's at least 1 minute gap (we need at least 1 minute for a shift)
          if (currentTime < blocked.start) {
            // Check if there's enough time (at least 1 minute difference)
            const currentMinutes = timeToMinutes(currentTime);
            const blockedStartMinutes = timeToMinutes(blocked.start);
            if (blockedStartMinutes - currentMinutes >= 1) {
              available.push({ start: currentTime, end: blocked.start });
            }
          }
          // Move current time to the end of this blocked range
          currentTime = blocked.end > currentTime ? blocked.end : currentTime;
        }
        
        // Add remaining time until end of day
        // Only add if there's at least 1 minute available
        const currentMinutes = timeToMinutes(currentTime);
        const endOfDayMinutes = 1439; // 23:59 in minutes
        if (endOfDayMinutes - currentMinutes >= 1) {
          available.push({ start: currentTime, end: '23:59' });
        }
      }

      setAvailableTimeRanges(available);

      // Generate helper text with 12-hour format
      if (available.length === 0) {
        setTimeHelper('⚠️ All times are blocked by existing shifts on this date');
      } else if (available.length === 1) {
        const startFormatted = formatTime(available[0].start, settings);
        const endFormatted = formatTime(available[0].end, settings);
        setTimeHelper(`✅ Available time: ${startFormatted} - ${endFormatted}`);
      } else {
        const rangesText = available.map(r => {
          const startFormatted = formatTime(r.start, settings);
          const endFormatted = formatTime(r.end, settings);
          return `${startFormatted} - ${endFormatted}`;
        }).join(', ');
        setTimeHelper(`✅ Available time ranges: ${rangesText}`);
      }

      // Auto-select next available time when date changes or when creating a new shift
      if (available.length > 0 && formData.date) {
        const firstAvailable = available[0];
        const currentStartTime = formData.start_time || '09:00';
        const currentEndTime = formData.end_time || '17:00';
        
        // Check if current times would overlap with existing shifts on this date
        const wouldOverlap = () => {
          if (existingShifts.length === 0) return false;
          
          const selectedDate = new Date(formData.date);
          const [startHours, startMinutes] = currentStartTime.split(':').map(Number);
          const [endHours, endMinutes] = currentEndTime.split(':').map(Number);
          
          const selectedStart = new Date(selectedDate);
          selectedStart.setHours(startHours, startMinutes || 0, 0, 0);
          
          const selectedEnd = new Date(selectedDate);
          selectedEnd.setHours(endHours, endMinutes || 0, 0, 0);
          
          if (selectedEnd <= selectedStart) {
            selectedEnd.setDate(selectedEnd.getDate() + 1);
          }
          
          for (const existingShift of existingShifts) {
            if (!existingShift.start_time || !existingShift.end_time) continue;
            
            const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
            const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
            
            const existingStart = new Date(selectedDate);
            existingStart.setHours(existingStartHours, existingStartMinutes || 0, 0, 0);
            
            const existingEnd = new Date(selectedDate);
            existingEnd.setHours(existingEndHours, existingEndMinutes || 0, 0, 0);
            
            if (existingEnd <= existingStart) {
              existingEnd.setDate(existingEnd.getDate() + 1);
            }
            
            if (existingStart < selectedEnd && existingEnd > selectedStart) {
              return true;
            }
          }
          return false;
        };
        
        // Auto-select if:
        // 1. Creating a new shift (not editing), OR
        // 2. Date changed and current times would overlap, OR
        // 3. Times are at default values
        const shouldAutoSelect = !shift || wouldOverlap() || 
                                 (currentStartTime === '09:00' && currentEndTime === '17:00');
        
        if (shouldAutoSelect) {
          // Use the first available range
          let suggestedStart = firstAvailable.start;
          let suggestedEnd = firstAvailable.end;
          
          // Calculate a reasonable end time (8 hours later or end of range, whichever is earlier)
          const [startHours, startMinutes] = suggestedStart.split(':').map(Number);
          const [endHours, endMinutes] = suggestedEnd.split(':').map(Number);
          
          const startMinutesTotal = startHours * 60 + startMinutes;
          const endMinutesTotal = endHours * 60 + endMinutes;
          
          // Suggest 8 hours duration, but not beyond the available range
          const suggestedEndMinutesTotal = Math.min(
            startMinutesTotal + 480, // 8 hours = 480 minutes
            endMinutesTotal
          );
          
          const suggestedEndHours = Math.floor(suggestedEndMinutesTotal / 60);
          const suggestedEndMinutes = suggestedEndMinutesTotal % 60;
          suggestedEnd = `${String(suggestedEndHours).padStart(2, '0')}:${String(suggestedEndMinutes).padStart(2, '0')}`;
          
          // Update times to next available slot
          setFormData(prev => ({
            ...prev,
            start_time: suggestedStart,
            end_time: suggestedEnd,
          }));
        }
      }
    };

    calculateAvailableRanges();
  }, [existingShifts, formData.date, shift]);

  // Helper function to check if a time is in a valid range (works for all statuses)
  // This uses the same overlap checking logic as checkOverlap to ensure consistency
  const isTimeValid = (time, isStartTime = true) => {
    if (!formData.date || !time) return false;

    // If no existing shifts, all times are valid
    if (existingShifts.length === 0) {
      return true;
    }

    // Format time for comparison (HH:mm -> HH:mm:ss)
    const formatTimeForComparison = (timeStr) => {
      if (!timeStr) return null;
      const parts = timeStr.split(':');
      if (parts.length === 2) {
        return timeStr + ':00'; // HH:mm -> HH:mm:ss
      }
      return timeStr;
    };

    const selectedDate = new Date(formData.date);

    // For start time: check if it's in any available range
    if (isStartTime) {
      const selectedTime = formatTimeForComparison(time);
      if (!selectedTime) return false;

      const [hours, minutes] = selectedTime.split(':').map(Number);
      const selectedStart = new Date(selectedDate);
      selectedStart.setHours(hours, minutes || 0, 0, 0);

      // Check if start time is in an available range
      // We need at least 1 minute available after the start time for a valid shift
      // Check by assuming a 1-minute shift and seeing if it overlaps
      const testEnd = new Date(selectedStart);
      testEnd.setMinutes(testEnd.getMinutes() + 1); // Add 1 minute for minimum shift duration

      // Check against all existing shifts - skip current shift if editing
      for (const existingShift of existingShifts) {
        if (!existingShift.start_time || !existingShift.end_time) continue;

        // Skip the current shift if we're editing (to allow keeping same times)
        if (shift && existingShift.id === shift.id) continue;

        const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
        const existingStart = new Date(selectedDate);
        existingStart.setHours(existingStartHours, existingStartMinutes || 0, 0, 0);

        const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
        const existingEnd = new Date(selectedDate);
        existingEnd.setHours(existingEndHours, existingEndMinutes || 0, 0, 0);

        if (existingEnd <= existingStart) {
          existingEnd.setDate(existingEnd.getDate() + 1);
        }

        // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
        // Using strict inequality allows adjacent shifts (one ends exactly when another starts)
        if (existingStart < testEnd && existingEnd > selectedStart) {
          return false;
        }
      }

      return true;
    }

    // For end time: check if the entire shift (start to end) doesn't overlap
    const selectedEndTime = formatTimeForComparison(time);
    const selectedStartTime = formatTimeForComparison(formData.start_time);
    
    if (!selectedEndTime || !selectedStartTime) return false;

    // End time must be after start time
    const [endHours, endMinutes] = selectedEndTime.split(':').map(Number);
    const [startHours, startMinutes] = selectedStartTime.split(':').map(Number);
    
    const selectedStart = new Date(selectedDate);
    selectedStart.setHours(startHours, startMinutes || 0, 0, 0);
    
    const selectedEnd = new Date(selectedDate);
    selectedEnd.setHours(endHours, endMinutes || 0, 0, 0);

    // Handle midnight crossover
    if (selectedEnd <= selectedStart) {
      selectedEnd.setDate(selectedEnd.getDate() + 1);
    }

    // Check against all existing shifts (all statuses) - skip current shift if editing
    for (const existingShift of existingShifts) {
      if (!existingShift.start_time || !existingShift.end_time) continue;
      
      // Skip the current shift if we're editing (to allow keeping same times)
      if (shift && existingShift.id === shift.id) continue;

      const [existingStartHours, existingStartMinutes] = existingShift.start_time.split(':').map(Number);
      const existingStart = new Date(selectedDate);
      existingStart.setHours(existingStartHours, existingStartMinutes || 0, 0, 0);

      const [existingEndHours, existingEndMinutes] = existingShift.end_time.split(':').map(Number);
      const existingEnd = new Date(selectedDate);
      existingEnd.setHours(existingEndHours, existingEndMinutes || 0, 0, 0);

      // Handle midnight crossover
      if (existingEnd <= existingStart) {
        existingEnd.setDate(existingEnd.getDate() + 1);
      }

      // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
      // Using strict inequality allows adjacent shifts (one ends exactly when another starts)
      if (existingStart < selectedEnd && existingEnd > selectedStart) {
        return false;
      }
    }

    return true;
  };

  // Auto-adjust end time when start time changes to a valid range
  const handleStartTimeChange = (e) => {
    const newStartTime = e.target.value;
    setFormData({ ...formData, start_time: newStartTime });

    // If end time becomes invalid or overlaps, suggest a valid end time
    if (newStartTime && formData.end_time) {
      // Find the next available end time in an available range
      const [startHours, startMinutes] = newStartTime.split(':').map(Number);
      
      // Try to find a suitable end time in available ranges
      for (const range of availableTimeRanges) {
        const [rangeStartHours, rangeStartMinutes] = range.start.split(':').map(Number);
        const [rangeEndHours, rangeEndMinutes] = range.end.split(':').map(Number);
        
        const rangeStartMinutesTotal = rangeStartHours * 60 + rangeStartMinutes;
        const rangeEndMinutesTotal = rangeEndHours * 60 + rangeEndMinutes;
        const newStartMinutesTotal = startHours * 60 + startMinutes;

        if (newStartMinutesTotal >= rangeStartMinutesTotal && newStartMinutesTotal < rangeEndMinutesTotal) {
          // Suggest end time 8 hours later or at range end, whichever is earlier
          const suggestedEndMinutes = Math.min(
            newStartMinutesTotal + 480, // 8 hours
            rangeEndMinutesTotal
          );
          const suggestedEndHours = Math.floor(suggestedEndMinutes / 60);
          const suggestedEndMinutesPart = suggestedEndMinutes % 60;
          const suggestedEndTime = `${String(suggestedEndHours).padStart(2, '0')}:${String(suggestedEndMinutesPart).padStart(2, '0')}`;
          
          // Only update if current end time would cause overlap
          if (!isTimeValid(formData.end_time, false) || formData.end_time <= newStartTime) {
            setFormData(prev => ({ ...prev, start_time: newStartTime, end_time: suggestedEndTime }));
            return;
          }
        }
      }
    }
  };

  // Handle end time change and validate
  const handleEndTimeChange = (e) => {
    const newEndTime = e.target.value;
    setFormData({ ...formData, end_time: newEndTime });
    // Validation will be checked automatically via isTimeValid
  };

  // Function to open date/time picker
  const openPicker = (inputRef) => {
    if (inputRef && inputRef.current) {
      // Modern browsers support showPicker() API
      if (typeof inputRef.current.showPicker === 'function') {
        inputRef.current.showPicker().catch(err => {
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

  const handleCopyShift = async () => {
    if (!copyDate) {
      setError('Please select a date to copy to');
      return;
    }

    if (copyDate === formData.date) {
      setError('Cannot copy to the same date');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const formatTimeForAPI = (timeStr) => {
        if (!timeStr) return '09:00:00';
        const parts = timeStr.split(':');
        if (parts.length === 2) {
          return timeStr + ':00';
        }
        return timeStr;
      };

      const copyData = {
        title: formData.title,
        date: copyDate,
        start_time: formatTimeForAPI(formData.start_time),
        end_time: formatTimeForAPI(formData.end_time),
        status: formData.status,
      };

      await shiftsAPI.create(copyData);
      setCopyDate('');
      onSuccess();
      // Optionally close or keep form open for another copy
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to copy shift');
      if (err.response?.data?.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
        setError(errorMessages);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Frontend validation: Check for overlap before submitting
    if (overlapWarning) {
      setError('Cannot create overlapping shifts. Please adjust the time or date.');
      return;
    }

    // Additional frontend validation: Ensure times are valid
    if (!isTimeValid(formData.start_time, true)) {
      setError('Invalid start time. Please select a valid start time.');
      return;
    }

    if (!isTimeValid(formData.end_time, false)) {
      setError('Invalid end time. This end time creates an overlap. Please adjust the time.');
      return;
    }
    
    setLoading(true);

    try {
      // Convert HH:mm to HH:mm:ss format for API
      // Only append :00 if time is in HH:mm format (not already HH:mm:ss)
      const formatTimeForAPI = (timeStr) => {
        if (!timeStr) return '09:00:00';
        const parts = timeStr.split(':');
        if (parts.length === 2) {
          return timeStr + ':00'; // HH:mm -> HH:mm:ss
        }
        return timeStr; // Already HH:mm:ss or other format
      };

      const submitData = {
        ...formData,
        start_time: formatTimeForAPI(formData.start_time),
        end_time: formatTimeForAPI(formData.end_time),
      };

      if (shift) {
        await shiftsAPI.update(shift.id, submitData);
      } else {
        await shiftsAPI.create(submitData);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save shift');
      if (err.response?.data?.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
        setError(errorMessages);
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
            {shift ? 'Edit Shift' : 'Create Shift'}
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
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status *
              </label>
              <div className="inline-flex rounded-md shadow-sm" role="group">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, status: 'Scheduled' })}
                  className={`px-4 py-2 text-sm font-medium border ${
                    formData.status === 'Scheduled'
                      ? 'bg-blue-600 text-white border-blue-600 z-10'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  } rounded-l-lg focus:z-10 focus:ring-2 focus:ring-blue-500`}
                >
                  Scheduled
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, status: 'Completed' })}
                  className={`px-4 py-2 text-sm font-medium border-t border-b ${
                    formData.status === 'Completed'
                      ? 'bg-blue-600 text-white border-blue-600 z-10'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  } focus:z-10 focus:ring-2 focus:ring-blue-500`}
                >
                  Completed
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, status: 'Cancelled' })}
                  className={`px-4 py-2 text-sm font-medium border ${
                    formData.status === 'Cancelled'
                      ? 'bg-blue-600 text-white border-blue-600 z-10'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  } rounded-r-lg focus:z-10 focus:ring-2 focus:ring-blue-500`}
                >
                  Cancelled
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="e.g., Morning Shift"
              />
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">
                  Date *
                </label>
                {shift && (
                  <button
                    type="button"
                    onClick={() => setCopyDate(formData.date)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    <FaCopy className="h-3 w-3" />
                    <span>Copy to Date</span>
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  ref={dateInputRef}
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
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
              {copyDate && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="date"
                    value={copyDate}
                    onChange={(e) => setCopyDate(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Select date to copy to"
                  />
                  <button
                    type="button"
                    onClick={handleCopyShift}
                    className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium flex items-center gap-1.5"
                  >
                    <FaCopy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCopyDate('')}
                    className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium flex items-center gap-1.5"
                  >
                    <FaTimes className="h-3.5 w-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time *
              </label>
              <TimeInput
                value={formData.start_time}
                onChange={handleStartTimeChange}
                required
                className={formData.start_time && !isTimeValid(formData.start_time, true)
                  ? 'border-red-300 focus:ring-red-500 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-500'
                }
              />
              {timeHelper && (
                <p className="mt-1 text-xs text-gray-600">{timeHelper}</p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time *
              </label>
              <TimeInput
                value={formData.end_time}
                onChange={handleEndTimeChange}
                required
                className={formData.end_time && !isTimeValid(formData.end_time, false)
                  ? 'border-red-300 focus:ring-red-500 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-500'
                }
              />
              {formData.start_time && formData.end_time && (
                <p className={`mt-1 text-xs ${
                  overlapWarning 
                    ? 'text-yellow-700' 
                    : isTimeValid(formData.end_time, false) 
                      ? 'text-green-700' 
                      : 'text-red-600'
                }`}>
                  {overlapWarning 
                    ? '⚠️ Overlap detected' 
                    : isTimeValid(formData.end_time, false) 
                      ? '✅ Valid time range' 
                      : '⚠️ This end time creates an overlap'}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:space-x-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium flex items-center gap-2 justify-center"
              >
                <FaTimes className="h-4 w-4" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={
                  loading || 
                  !!overlapWarning || 
                  !isTimeValid(formData.start_time, true) || 
                  !isTimeValid(formData.end_time, false)
                }
                className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium flex items-center gap-2 justify-center"
              >
                <FaSave className="h-4 w-4" />
                <span>{loading ? 'Saving...' : shift ? 'Update' : 'Create'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ShiftForm;
