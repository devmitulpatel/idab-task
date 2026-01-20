import { createContext, useContext, useState, useEffect } from 'react';
import { settingsAPI } from '../services/api/settings';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [timeFormat, setTimeFormat] = useState('12'); // '12' or '24'
  const [timezone, setTimezone] = useState('UTC');
  const [timezoneOffset, setTimezoneOffset] = useState('+00:00');
  const [timezoneDisplay, setTimezoneDisplay] = useState('UTC (UTC+00:00)');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsAPI.getSettings();
      // Laravel JsonResource wraps single resources in a 'data' key
      const data = response.data.data || response.data;
      
      setTimeFormat(data.time_format || '12');
      setTimezone(data.timezone || 'UTC');
      setTimezoneOffset(data.timezone_offset || '+00:00');
      setTimezoneDisplay(data.timezone_display || 'UTC (UTC+00:00)');
    } catch (error) {
      console.error('Failed to load settings:', error);
      // Use defaults on error
      setTimeFormat('12');
      setTimezone('UTC');
      setTimezoneOffset('+00:00');
      setTimezoneDisplay('UTC (UTC+00:00)');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (settings) => {
    try {
      const response = await settingsAPI.updateSettings(settings);
      // Laravel JsonResource wraps single resources in a 'data' key
      const data = response.data.data || response.data;
      
      // Update state with new settings
      if (data.time_format !== undefined) {
        setTimeFormat(data.time_format);
      }
      if (data.timezone !== undefined) {
        setTimezone(data.timezone);
      }
      if (data.timezone_offset !== undefined) {
        setTimezoneOffset(data.timezone_offset);
      }
      if (data.timezone_display !== undefined) {
        setTimezoneDisplay(data.timezone_display);
      }
      
      return data;
    } catch (error) {
      console.error('Failed to update settings:', error);
      console.error('Error details:', error.response?.data);
      throw error;
    }
  };

  const value = {
    timeFormat,
    timezone,
    timezoneOffset,
    timezoneDisplay,
    loading,
    loadSettings,
    updateSettings,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
