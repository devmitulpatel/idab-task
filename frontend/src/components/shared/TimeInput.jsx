import { useState, useEffect, useRef } from 'react';
import { FaClock } from 'react-icons/fa';
import { useSettings } from '../../contexts/SettingsContext';

/**
 * Custom Time Input Component that displays time according to global format (12hr/24hr)
 * Internally works with 24hr format but displays in user's preferred format
 */
const TimeInput = ({ value, onChange, min, max, required, className = '', disabled = false, placeholder = '' }) => {
  const settings = useSettings();
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  // Convert 24hr format (HH:mm) to display format (12hr or 24hr)
  const formatForDisplay = (time24) => {
    if (!time24) return '';
    
    const timeStr = time24.includes(':') ? time24.split(':').slice(0, 2).join(':') : time24;
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return time24;
    
    if (settings.timeFormat === '12') {
      const period = hours >= 12 ? 'PM' : 'AM';
      const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
      return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
    }
    
    return timeStr; // 24hr format
  };

  // Convert display format (12hr or 24hr) back to 24hr format (HH:mm)
  const parseFromDisplay = (displayTime) => {
    if (!displayTime) return '';
    
    // If already in 24hr format (HH:mm or HH:mm:ss)
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(displayTime)) {
      const [hours, minutes] = displayTime.split(':').map(Number);
      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
      }
    }
    
    // Parse 12hr format (HH:mm AM/PM)
    const match = displayTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      let [, hours, minutes, period] = match;
      hours = parseInt(hours, 10);
      minutes = parseInt(minutes, 10);
      
      if (period.toUpperCase() === 'PM' && hours !== 12) {
        hours += 12;
      } else if (period.toUpperCase() === 'AM' && hours === 12) {
        hours = 0;
      }
      
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
    
    return '';
  };

  // Update display value when value prop changes
  useEffect(() => {
    if (value && !isFocused) {
      setDisplayValue(formatForDisplay(value));
    }
  }, [value, settings.timeFormat, isFocused]);

  // Initialize display value
  useEffect(() => {
    if (value) {
      setDisplayValue(formatForDisplay(value));
    } else {
      setDisplayValue('');
    }
  }, [value]);

  const handleChange = (e) => {
    const newDisplayValue = e.target.value;
    setDisplayValue(newDisplayValue);
    
    // Try to parse and convert to 24hr format
    const time24 = parseFromDisplay(newDisplayValue);
    if (time24) {
      onChange({ target: { value: time24 } });
    }
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    
    // Validate and format on blur
    const time24 = parseFromDisplay(displayValue);
    if (time24) {
      setDisplayValue(formatForDisplay(time24));
    } else if (displayValue) {
      // Invalid format, try to fix or clear
      if (value) {
        setDisplayValue(formatForDisplay(value));
      } else {
        setDisplayValue('');
      }
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    // When focused, show the raw value for easier editing
    if (value) {
      setDisplayValue(formatForDisplay(value));
    }
  };

  const openPicker = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      // For 24hr format, use native time input picker if available
      if (settings.timeFormat === '24' && inputRef.current && typeof inputRef.current.showPicker === 'function') {
        // Try to use native time input for better UX
        const tempInput = document.createElement('input');
        tempInput.type = 'time';
        tempInput.value = value || '00:00';
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        tempInput.style.pointerEvents = 'none';
        tempInput.style.width = '0';
        tempInput.style.height = '0';
        document.body.appendChild(tempInput);
        
        tempInput.showPicker()
          .then(() => {
            if (tempInput.value) {
              const time24 = tempInput.value.substring(0, 5); // HH:mm
              onChange({ target: { value: time24 } });
            }
          })
          .catch(() => {
            // Fallback to text input focus
            inputRef.current?.focus();
          })
          .finally(() => {
            document.body.removeChild(tempInput);
          });
      }
    }
  };

  // For 24hr format, use native time input for better browser support
  if (settings.timeFormat === '24') {
    return (
      <div className="relative">
        <input
          ref={inputRef}
          type="time"
          value={value || ''}
          onChange={onChange}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          className={`w-full px-3 py-2.5 sm:py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 text-sm ${className}`}
          style={{
            WebkitAppearance: 'none',
            MozAppearance: 'textfield'
          }}
        />
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Open time picker"
        >
          <FaClock className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // For 12hr format, use custom text input
  const inputPlaceholder = placeholder || 'HH:mm AM/PM';

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={inputPlaceholder}
        required={required}
        disabled={disabled}
        pattern="^\d{1,2}:\d{2}\s*(AM|PM)$"
        className={`w-full px-3 py-2.5 sm:py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 text-sm ${className}`}
        style={{
          textTransform: 'uppercase'
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.focus()}
        disabled={disabled}
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Click to edit time"
      >
        <FaClock className="h-4 w-4" />
      </button>
    </div>
  );
};

export default TimeInput;
