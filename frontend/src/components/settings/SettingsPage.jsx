import { useState, useEffect } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import { settingsAPI } from '../../services/api/settings';
import { hoursLimitsAPI } from '../../services/api/hoursLimits';
import { shiftLimitsAPI } from '../../services/api/shiftLimits';
import AppLayout from '../layout/AppLayout';
import { FaSave, FaClock, FaGlobe, FaUserClock } from 'react-icons/fa';

// Common IANA timezones grouped by region
const TIMEZONES = [
  { region: 'Americas', timezones: [
    { value: 'America/New_York', label: 'Eastern Time (New York)' },
    { value: 'America/Chicago', label: 'Central Time (Chicago)' },
    { value: 'America/Denver', label: 'Mountain Time (Denver)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (Los Angeles)' },
    { value: 'America/Phoenix', label: 'Arizona Time (Phoenix)' },
    { value: 'America/Anchorage', label: 'Alaska Time (Anchorage)' },
    { value: 'America/Honolulu', label: 'Hawaii Time (Honolulu)' },
    { value: 'America/Toronto', label: 'Eastern Time (Toronto)' },
    { value: 'America/Vancouver', label: 'Pacific Time (Vancouver)' },
    { value: 'America/Mexico_City', label: 'Central Time (Mexico City)' },
    { value: 'America/Sao_Paulo', label: 'Brasília Time (São Paulo)' },
    { value: 'America/Buenos_Aires', label: 'Argentina Time (Buenos Aires)' },
  ]},
  { region: 'Europe', timezones: [
    { value: 'Europe/London', label: 'Greenwich Mean Time (London)' },
    { value: 'Europe/Paris', label: 'Central European Time (Paris)' },
    { value: 'Europe/Berlin', label: 'Central European Time (Berlin)' },
    { value: 'Europe/Rome', label: 'Central European Time (Rome)' },
    { value: 'Europe/Madrid', label: 'Central European Time (Madrid)' },
    { value: 'Europe/Amsterdam', label: 'Central European Time (Amsterdam)' },
    { value: 'Europe/Stockholm', label: 'Central European Time (Stockholm)' },
    { value: 'Europe/Warsaw', label: 'Central European Time (Warsaw)' },
    { value: 'Europe/Moscow', label: 'Moscow Time' },
    { value: 'Europe/Istanbul', label: 'Turkey Time (Istanbul)' },
  ]},
  { region: 'Asia', timezones: [
    { value: 'Asia/Dubai', label: 'Gulf Standard Time (Dubai)' },
    { value: 'Asia/Karachi', label: 'Pakistan Standard Time (Karachi)' },
    { value: 'Asia/Kolkata', label: 'India Standard Time (Kolkata)' },
    { value: 'Asia/Bangkok', label: 'Indochina Time (Bangkok)' },
    { value: 'Asia/Singapore', label: 'Singapore Time' },
    { value: 'Asia/Hong_Kong', label: 'Hong Kong Time' },
    { value: 'Asia/Shanghai', label: 'China Standard Time (Shanghai)' },
    { value: 'Asia/Tokyo', label: 'Japan Standard Time (Tokyo)' },
    { value: 'Asia/Seoul', label: 'Korea Standard Time (Seoul)' },
    { value: 'Asia/Jakarta', label: 'Western Indonesia Time (Jakarta)' },
  ]},
  { region: 'Oceania', timezones: [
    { value: 'Australia/Sydney', label: 'Australian Eastern Time (Sydney)' },
    { value: 'Australia/Melbourne', label: 'Australian Eastern Time (Melbourne)' },
    { value: 'Australia/Brisbane', label: 'Australian Eastern Time (Brisbane)' },
    { value: 'Australia/Perth', label: 'Australian Western Time (Perth)' },
    { value: 'Pacific/Auckland', label: 'New Zealand Time (Auckland)' },
  ]},
  { region: 'Africa', timezones: [
    { value: 'Africa/Cairo', label: 'Eastern European Time (Cairo)' },
    { value: 'Africa/Johannesburg', label: 'South Africa Standard Time (Johannesburg)' },
    { value: 'Africa/Lagos', label: 'West Africa Time (Lagos)' },
  ]},
  { region: 'UTC', timezones: [
    { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  ]},
];

const SettingsPage = () => {
  const { timeFormat, timezone, timezoneDisplay, loading: settingsLoading, updateSettings, loadSettings } = useSettings();
  const [formData, setFormData] = useState({
    timeFormat: '12',
    timezone: 'UTC',
    shiftLimitTotal: { enabled: false, value: '' },
    shiftLimitYear: { enabled: false, value: '' },
    shiftLimitMonth: { enabled: false, value: '' },
    shiftLimitWeek: { enabled: false, value: '' },
    shiftLimitDay: { enabled: false, value: '' },
    hoursLimitTotal: { enabled: false, value: '' },
    hoursLimitYear: { enabled: false, value: '' },
    hoursLimitMonth: { enabled: false, value: '' },
    hoursLimitWeek: { enabled: false, value: '' },
    hoursLimitDay: { enabled: false, value: '' },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loadingLimits, setLoadingLimits] = useState(true);

  useEffect(() => {
    loadShiftLimits();
    loadHoursLimits();
  }, []);

  useEffect(() => {
    if (!settingsLoading) {
      setFormData(prev => ({
        ...prev,
        timeFormat: timeFormat || '12',
        timezone: timezone || 'UTC',
      }));
    }
  }, [timeFormat, timezone, settingsLoading]);

  const loadShiftLimits = async () => {
    try {
      setLoadingLimits(true);
      const response = await settingsAPI.getSettings();
      const data = response.data.data || response.data;
      
      setFormData(prev => ({
        ...prev,
        shiftLimitTotal: {
          enabled: data.shift_limit_total_default !== null && data.shift_limit_total_default !== undefined,
          value: data.shift_limit_total_default || '',
        },
        shiftLimitYear: {
          enabled: data.shift_limit_year_default !== null && data.shift_limit_year_default !== undefined,
          value: data.shift_limit_year_default || '',
        },
        shiftLimitMonth: {
          enabled: data.shift_limit_month_default !== null && data.shift_limit_month_default !== undefined,
          value: data.shift_limit_month_default || '',
        },
        shiftLimitWeek: {
          enabled: data.shift_limit_week_default !== null && data.shift_limit_week_default !== undefined,
          value: data.shift_limit_week_default || '',
        },
        shiftLimitDay: {
          enabled: data.shift_limit_day_default !== null && data.shift_limit_day_default !== undefined,
          value: data.shift_limit_day_default || '',
        },
      }));
    } catch (error) {
      console.error('Failed to load shift limits:', error);
    } finally {
      setLoadingLimits(false);
    }
  };

  const loadHoursLimits = async () => {
    try {
      const response = await settingsAPI.getSettings();
      const data = response.data.data || response.data;
      
      setFormData(prev => ({
        ...prev,
        hoursLimitTotal: {
          enabled: data.hours_limit_total_default !== null && data.hours_limit_total_default !== undefined,
          value: data.hours_limit_total_default || '',
        },
        hoursLimitYear: {
          enabled: data.hours_limit_year_default !== null && data.hours_limit_year_default !== undefined,
          value: data.hours_limit_year_default || '',
        },
        hoursLimitMonth: {
          enabled: data.hours_limit_month_default !== null && data.hours_limit_month_default !== undefined,
          value: data.hours_limit_month_default || '',
        },
        hoursLimitWeek: {
          enabled: data.hours_limit_week_default !== null && data.hours_limit_week_default !== undefined,
          value: data.hours_limit_week_default || '',
        },
        hoursLimitDay: {
          enabled: data.hours_limit_day_default !== null && data.hours_limit_day_default !== undefined,
          value: data.hours_limit_day_default || '',
        },
      }));
    } catch (error) {
      console.error('Failed to load hours limits:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSaving(true);

    try {
      // Build settings update object
      const settingsUpdate = {
        time_format: formData.timeFormat,
        timezone: formData.timezone,
      };

      // Add shift limit defaults - always include them, even if null
      const totalValue = formData.shiftLimitTotal.enabled && formData.shiftLimitTotal.value 
        ? parseInt(formData.shiftLimitTotal.value) 
        : null;
      const yearValue = formData.shiftLimitYear.enabled && formData.shiftLimitYear.value 
        ? parseInt(formData.shiftLimitYear.value) 
        : null;
      const monthValue = formData.shiftLimitMonth.enabled && formData.shiftLimitMonth.value 
        ? parseInt(formData.shiftLimitMonth.value) 
        : null;
      const weekValue = formData.shiftLimitWeek.enabled && formData.shiftLimitWeek.value 
        ? parseInt(formData.shiftLimitWeek.value) 
        : null;
      const dayValue = formData.shiftLimitDay.enabled && formData.shiftLimitDay.value 
        ? parseInt(formData.shiftLimitDay.value) 
        : null;

      settingsUpdate.shift_limit_total_default = totalValue;
      settingsUpdate.shift_limit_year_default = yearValue;
      settingsUpdate.shift_limit_month_default = monthValue;
      settingsUpdate.shift_limit_week_default = weekValue;
      settingsUpdate.shift_limit_day_default = dayValue;

      // Add hours limit defaults - always include them, even if null
      const hoursTotalValue = formData.hoursLimitTotal.enabled && formData.hoursLimitTotal.value 
        ? parseFloat(formData.hoursLimitTotal.value) 
        : null;
      const hoursYearValue = formData.hoursLimitYear.enabled && formData.hoursLimitYear.value 
        ? parseFloat(formData.hoursLimitYear.value) 
        : null;
      const hoursMonthValue = formData.hoursLimitMonth.enabled && formData.hoursLimitMonth.value 
        ? parseFloat(formData.hoursLimitMonth.value) 
        : null;
      const hoursWeekValue = formData.hoursLimitWeek.enabled && formData.hoursLimitWeek.value 
        ? parseFloat(formData.hoursLimitWeek.value) 
        : null;
      const hoursDayValue = formData.hoursLimitDay.enabled && formData.hoursLimitDay.value 
        ? parseFloat(formData.hoursLimitDay.value) 
        : null;

      settingsUpdate.hours_limit_total_default = hoursTotalValue;
      settingsUpdate.hours_limit_year_default = hoursYearValue;
      settingsUpdate.hours_limit_month_default = hoursMonthValue;
      settingsUpdate.hours_limit_week_default = hoursWeekValue;
      settingsUpdate.hours_limit_day_default = hoursDayValue;

      await updateSettings(settingsUpdate);
      
      // Also create/update global limits in employee_shift_limits table
      const globalShiftLimits = [
        { type: 'total', value: totalValue, enabled: formData.shiftLimitTotal.enabled },
        { type: 'year', value: yearValue, enabled: formData.shiftLimitYear.enabled },
        { type: 'month', value: monthValue, enabled: formData.shiftLimitMonth.enabled },
        { type: 'week', value: weekValue, enabled: formData.shiftLimitWeek.enabled },
        { type: 'day', value: dayValue, enabled: formData.shiftLimitDay.enabled },
      ];
      
      // Create or update global shift limits
      for (const limit of globalShiftLimits) {
        if (limit.enabled && limit.value !== null && limit.value !== '') {
          try {
            // Try to create first
            await shiftLimitsAPI.create({
              employee_id: null, // Global limit
              limit_type: limit.type,
              limit_value: parseInt(limit.value),
              enabled: true,
            });
          } catch (err) {
            // If limit already exists (unique constraint), try to update it
            try {
              const globalResponse = await shiftLimitsAPI.getGlobal();
              const globalLimitsData = globalResponse.data?.data || [];
              const existingLimit = globalLimitsData.find(l => l.limit_type === limit.type);
              if (existingLimit) {
                await shiftLimitsAPI.update(existingLimit.id, {
                  limit_value: parseInt(limit.value),
                  enabled: true,
                });
              }
            } catch (updateErr) {
              console.error(`Failed to update global shift ${limit.type} limit:`, updateErr);
            }
          }
        } else {
          // If disabled, try to delete the global limit
          try {
            const globalResponse = await shiftLimitsAPI.getGlobal();
            const globalLimitsData = globalResponse.data?.data || [];
            const existingLimit = globalLimitsData.find(l => l.limit_type === limit.type);
            if (existingLimit) {
              await shiftLimitsAPI.delete(existingLimit.id);
            }
          } catch (deleteErr) {
            // Ignore if limit doesn't exist
            console.error(`Failed to delete global shift ${limit.type} limit:`, deleteErr);
          }
        }
      }
      
      // Also create/update global limits in employee_hours_limits table
      const globalLimits = [
        { type: 'total', value: hoursTotalValue, enabled: formData.hoursLimitTotal.enabled },
        { type: 'year', value: hoursYearValue, enabled: formData.hoursLimitYear.enabled },
        { type: 'month', value: hoursMonthValue, enabled: formData.hoursLimitMonth.enabled },
        { type: 'week', value: hoursWeekValue, enabled: formData.hoursLimitWeek.enabled },
        { type: 'day', value: hoursDayValue, enabled: formData.hoursLimitDay.enabled },
      ];
      
      // Create or update global limits
      for (const limit of globalLimits) {
        if (limit.enabled && limit.value !== null && limit.value !== '') {
          try {
            // Try to create first
            await hoursLimitsAPI.create({
              employee_id: null, // Global limit
              limit_type: limit.type,
              limit_value: parseFloat(limit.value),
              enabled: true,
            });
          } catch (err) {
            // If limit already exists (unique constraint), try to update it
            try {
              const globalResponse = await hoursLimitsAPI.getGlobal();
              const globalLimitsData = globalResponse.data?.data || [];
              const existingLimit = globalLimitsData.find(l => l.limit_type === limit.type);
              if (existingLimit) {
                await hoursLimitsAPI.update(existingLimit.id, {
                  limit_value: parseFloat(limit.value),
                  enabled: true,
                });
              }
            } catch (updateErr) {
              console.error(`Failed to update global ${limit.type} limit:`, updateErr);
            }
          }
        } else {
          // If disabled, try to delete the global limit
          try {
            const globalResponse = await hoursLimitsAPI.getGlobal();
            const globalLimitsData = globalResponse.data?.data || [];
            const existingLimit = globalLimitsData.find(l => l.limit_type === limit.type);
            if (existingLimit) {
              await hoursLimitsAPI.delete(existingLimit.id);
            }
          } catch (deleteErr) {
            // Ignore if limit doesn't exist
            console.error(`Failed to delete global ${limit.type} limit:`, deleteErr);
          }
        }
      }
      
      // Reload settings to get updated timezone display
      await loadSettings();
      await loadShiftLimits();
      await loadHoursLimits();
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLimitToggle = (limitType) => {
    setFormData(prev => ({
      ...prev,
      [limitType]: {
        ...prev[limitType],
        enabled: !prev[limitType].enabled,
      },
    }));
  };

  const handleLimitValueChange = (limitType, value) => {
    // Allow positive numbers (integers for shift limits, decimals for hours limits)
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setFormData(prev => ({
        ...prev,
        [limitType]: {
          ...prev[limitType],
          value: value,
        },
      }));
    }
  };

  const handleTimeFormatChange = (format) => {
    setFormData({ ...formData, timeFormat: format });
  };

  const handleTimezoneChange = (e) => {
    setFormData({ ...formData, timezone: e.target.value });
  };

  // Get current time example
  const getCurrentTimeExample = () => {
    try {
      const now = new Date();
      const options = {
        hour: 'numeric',
        minute: '2-digit',
        hour12: formData.timeFormat === '12',
        timeZone: formData.timezone,
      };
      return new Intl.DateTimeFormat('en-US', options).format(now);
    } catch (error) {
      return 'Error displaying time';
    }
  };

  if (settingsLoading) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Loading settings...</div>
      </div>
    );
  }

  return (
    <AppLayout activeTabOverride="settings">
      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        <div className="mb-6 border-b border-gray-200 pb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FaGlobe className="h-6 w-6" />
            Global Settings
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Configure the global time format and timezone for the Rota Management System.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-4 py-5 sm:px-6 space-y-6 bg-gray-50">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-green-800">Settings updated successfully!</p>
                  </div>
                </div>
              </div>
            )}

            {/* Time Format Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <FaClock className="inline h-4 w-4 mr-2" />
                Time Format
              </label>
              <div className="flex gap-6">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="timeFormat"
                    value="12"
                    checked={formData.timeFormat === '12'}
                    onChange={() => handleTimeFormatChange('12')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">12-hour (9:00 AM - 5:00 PM)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="timeFormat"
                    value="24"
                    checked={formData.timeFormat === '24'}
                    onChange={() => handleTimeFormatChange('24')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">24-hour (09:00 - 17:00)</span>
                </label>
              </div>
            </div>

            {/* Timezone Selection */}
            <div>
              <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-2">
                <FaGlobe className="inline h-4 w-4 mr-2" />
                Timezone
              </label>
              <select
                id="timezone"
                value={formData.timezone}
                onChange={handleTimezoneChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                {TIMEZONES.map((group) => (
                  <optgroup key={group.region} label={group.region}>
                    {group.timezones.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {timezoneDisplay && (
                <p className="mt-2 text-sm text-gray-500">
                  Current timezone: <span className="font-medium">{timezoneDisplay}</span>
                </p>
              )}
            </div>

            {/* Preview */}
            <div className="bg-white rounded-md p-4 border border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
              <p className="text-lg font-semibold text-gray-900">
                Current time: {getCurrentTimeExample()} ({timezoneDisplay || formData.timezone})
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Example time range: {formData.timeFormat === '12' ? '9:00 AM - 5:00 PM' : '09:00 - 17:00'}
              </p>
            </div>

            {/* Shift Limits Section */}
            <div className="mt-8 pt-8 border-t border-gray-300">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaUserClock className="h-5 w-5" />
                Shift Limits (Global Defaults)
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Set default shift count limits that apply to all employees. These can be overridden for individual employees.
              </p>

              {loadingLimits ? (
                <div className="text-center py-4">
                  <div className="text-sm text-gray-500">Loading shift limits...</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Total Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.shiftLimitTotal.enabled}
                            onChange={() => handleLimitToggle('shiftLimitTotal')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Total Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum number of shifts an employee can be assigned in total (lifetime)
                        </p>
                        {formData.shiftLimitTotal.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="1"
                              value={formData.shiftLimitTotal.value}
                              onChange={(e) => handleLimitValueChange('shiftLimitTotal', e.target.value)}
                              placeholder="Enter limit"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Year Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.shiftLimitYear.enabled}
                            onChange={() => handleLimitToggle('shiftLimitYear')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Annual Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum number of shifts an employee can be assigned per year
                        </p>
                        {formData.shiftLimitYear.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="1"
                              value={formData.shiftLimitYear.value}
                              onChange={(e) => handleLimitValueChange('shiftLimitYear', e.target.value)}
                              placeholder="Enter limit"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Month Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.shiftLimitMonth.enabled}
                            onChange={() => handleLimitToggle('shiftLimitMonth')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Monthly Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum number of shifts an employee can be assigned per month
                        </p>
                        {formData.shiftLimitMonth.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="1"
                              value={formData.shiftLimitMonth.value}
                              onChange={(e) => handleLimitValueChange('shiftLimitMonth', e.target.value)}
                              placeholder="Enter limit"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Week Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.shiftLimitWeek.enabled}
                            onChange={() => handleLimitToggle('shiftLimitWeek')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Weekly Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum number of shifts an employee can be assigned per week
                        </p>
                        {formData.shiftLimitWeek.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="1"
                              value={formData.shiftLimitWeek.value}
                              onChange={(e) => handleLimitValueChange('shiftLimitWeek', e.target.value)}
                              placeholder="Enter limit"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Day Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.shiftLimitDay.enabled}
                            onChange={() => handleLimitToggle('shiftLimitDay')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Daily Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum number of shifts an employee can be assigned per day
                        </p>
                        {formData.shiftLimitDay.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="1"
                              value={formData.shiftLimitDay.value}
                              onChange={(e) => handleLimitValueChange('shiftLimitDay', e.target.value)}
                              placeholder="Enter limit"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hours Limits Section */}
            <div className="mt-8 pt-8 border-t border-gray-300">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaClock className="h-5 w-5" />
                Hours Limits (Global Defaults)
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Set default hours limits that apply to all employees. These can be overridden for individual employees.
              </p>

              {loadingLimits ? (
                <div className="text-center py-4">
                  <div className="text-sm text-gray-500">Loading hours limits...</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Total Hours Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.hoursLimitTotal.enabled}
                            onChange={() => handleLimitToggle('hoursLimitTotal')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Total Hours Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum total hours an employee can work (lifetime)
                        </p>
                        {formData.hoursLimitTotal.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={formData.hoursLimitTotal.value}
                              onChange={(e) => handleLimitValueChange('hoursLimitTotal', e.target.value)}
                              placeholder="Enter limit (e.g., 10000)"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Year Hours Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.hoursLimitYear.enabled}
                            onChange={() => handleLimitToggle('hoursLimitYear')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Annual Hours Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum hours an employee can work per year
                        </p>
                        {formData.hoursLimitYear.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={formData.hoursLimitYear.value}
                              onChange={(e) => handleLimitValueChange('hoursLimitYear', e.target.value)}
                              placeholder="Enter limit (e.g., 2000)"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Month Hours Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.hoursLimitMonth.enabled}
                            onChange={() => handleLimitToggle('hoursLimitMonth')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Monthly Hours Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum hours an employee can work per month
                        </p>
                        {formData.hoursLimitMonth.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={formData.hoursLimitMonth.value}
                              onChange={(e) => handleLimitValueChange('hoursLimitMonth', e.target.value)}
                              placeholder="Enter limit (e.g., 160)"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Week Hours Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.hoursLimitWeek.enabled}
                            onChange={() => handleLimitToggle('hoursLimitWeek')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Weekly Hours Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum hours an employee can work per week
                        </p>
                        {formData.hoursLimitWeek.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={formData.hoursLimitWeek.value}
                              onChange={(e) => handleLimitValueChange('hoursLimitWeek', e.target.value)}
                              placeholder="Enter limit (e.g., 40)"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Day Hours Limit */}
                  <div className="bg-white rounded-md p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          <input
                            type="checkbox"
                            checked={formData.hoursLimitDay.enabled}
                            onChange={() => handleLimitToggle('hoursLimitDay')}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          Daily Hours Limit
                        </label>
                        <p className="text-xs text-gray-500 ml-6 mb-2">
                          Maximum hours an employee can work per day
                        </p>
                        {formData.hoursLimitDay.enabled && (
                          <div className="ml-6">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={formData.hoursLimitDay.value}
                              onChange={(e) => handleLimitValueChange('hoursLimitDay', e.target.value)}
                              placeholder="Enter limit (e.g., 8)"
                              className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="px-4 py-4 sm:px-6 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaSave className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
