import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay } from 'date-fns';
import { FaChevronLeft, FaChevronRight, FaClock, FaUser, FaBriefcase, FaEdit, FaTrash } from 'react-icons/fa';
import { formatTimeRange } from '../../utils/timeFormat';
import { useSettings } from '../../contexts/SettingsContext';

const CalendarView = ({ rotas, selectedDate, onDateSelect, onCreateShift, onEdit, onDelete }) => {
  const settings = useSettings();
  const navigate = useNavigate();
  
  // Load persisted current month from localStorage or use selectedDate
  const loadCurrentMonth = () => {
    const savedMonth = localStorage.getItem('rota_calendarMonth');
    if (savedMonth) {
      try {
        return new Date(savedMonth);
      } catch (e) {
        return new Date(selectedDate);
      }
    }
    return new Date(selectedDate);
  };

  const [currentMonth, setCurrentMonth] = useState(loadCurrentMonth);
  const savedScrollPositionRef = useRef(null);

  // Persist currentMonth to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('rota_calendarMonth', currentMonth.toISOString());
  }, [currentMonth]);

  // Restore scroll position after selectedDate changes
  useEffect(() => {
    if (savedScrollPositionRef.current !== null) {
      // Use requestAnimationFrame to ensure DOM has updated
      requestAnimationFrame(() => {
        window.scrollTo(0, savedScrollPositionRef.current);
        savedScrollPositionRef.current = null;
      });
    }
  }, [selectedDate]);

  // Update currentMonth when selectedDate changes significantly (different month)
  useEffect(() => {
    const selectedDateObj = new Date(selectedDate);
    const selectedDateMonth = selectedDateObj.getMonth();
    const selectedDateYear = selectedDateObj.getFullYear();
    const currentMonthMonth = currentMonth.getMonth();
    const currentMonthYear = currentMonth.getFullYear();
    
    // Only update if the selected date is in a different month/year
    if (selectedDateMonth !== currentMonthMonth || selectedDateYear !== currentMonthYear) {
      setCurrentMonth(selectedDateObj);
      localStorage.setItem('rota_calendarMonth', selectedDateObj.toISOString());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  // Group rotas by date
  const rotasByDate = rotas.reduce((acc, rota) => {
    if (rota.shift?.date) {
      const dateKey = format(new Date(rota.shift.date), 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(rota);
    }
    return acc;
  }, {});

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 }); // Monday

  const daysInMonth = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const handlePreviousMonth = () => {
    const newMonth = subMonths(currentMonth, 1);
    setCurrentMonth(newMonth);
    localStorage.setItem('rota_calendarMonth', newMonth.toISOString());
  };

  const handleNextMonth = () => {
    const newMonth = addMonths(currentMonth, 1);
    setCurrentMonth(newMonth);
    localStorage.setItem('rota_calendarMonth', newMonth.toISOString());
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    localStorage.setItem('rota_calendarMonth', today.toISOString());
  };

  const getRotasForDate = (date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return rotasByDate[dateKey] || [];
  };

  const isSelectedDate = (date) => {
    return isSameDay(date, new Date(selectedDate));
  };

  const isToday = (date) => {
    return isSameDay(date, new Date());
  };

  const handleDateClick = (dateString) => {
    // Save current scroll position
    savedScrollPositionRef.current = window.scrollY || window.pageYOffset;
    
    // Call the date select handler
    onDateSelect(dateString);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Calendar Header */}
      <div className="px-4 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center justify-between sm:justify-start gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreviousMonth}
              className="p-2 rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
              title="Previous month"
            >
              <FaChevronLeft />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 font-medium"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
              title="Next month"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
        <button
          onClick={onCreateShift}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium whitespace-nowrap flex items-center gap-2 justify-center"
        >
          <FaBriefcase />
          Assign Shift
        </button>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {weekDays.map((day) => (
          <div
            key={day}
            className="px-2 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider bg-gray-50"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
        {daysInMonth.map((day, idx) => {
          const dayRotas = getRotasForDate(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = isSelectedDate(day);
          const isTodayDate = isToday(day);

          return (
            <div
              key={idx}
              className={`min-h-[100px] p-2 bg-white ${
                !isCurrentMonth ? 'bg-gray-50 opacity-50' : ''
              } ${isSelected ? 'ring-2 ring-blue-500 ring-inset' : ''} cursor-pointer hover:bg-gray-50 transition-colors`}
              onClick={() => handleDateClick(format(day, 'yyyy-MM-dd'))}
            >
              <div
                className={`text-sm font-medium mb-1 ${
                  isTodayDate
                    ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center'
                    : isSelected
                    ? 'text-blue-600'
                    : 'text-gray-900'
                }`}
              >
                {format(day, 'd')}
              </div>
              <div className="space-y-1">
                {dayRotas.slice(0, 2).map((rota) => (
                  <div
                    key={rota.id}
                    className="text-xs bg-blue-100 text-blue-800 rounded px-1.5 py-0.5 truncate"
                    title={`${rota.employee?.name || 'Unknown'} - ${rota.shift?.title || 'Shift'}`}
                  >
                    <div 
                      className="flex items-center gap-1 truncate cursor-pointer hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (rota.employee?.id) {
                          navigate(`/employee/${rota.employee.id}`);
                        }
                      }}
                    >
                      <FaUser className="flex-shrink-0" />
                      <span className="truncate">{rota.employee?.name || 'Unknown'}</span>
                    </div>
                    {rota.shift?.start_time && rota.shift?.end_time && (
                      <div className="flex items-center gap-1 text-blue-700 mt-0.5">
                        <FaClock className="flex-shrink-0 text-[10px]" />
                        <span className="truncate text-[10px]">
                          {rota.shift?.start_time_formatted && rota.shift?.end_time_formatted
                            ? `${rota.shift.start_time_formatted} - ${rota.shift.end_time_formatted}`
                            : formatTimeRange(rota.shift.start_time, rota.shift.end_time, settings)}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
                {dayRotas.length > 2 && (
                  <div className="text-xs text-gray-600 font-medium px-1.5">
                    +{dayRotas.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FaClock className="text-blue-600" />
            Assignments for {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
          </h4>
          {getRotasForDate(new Date(selectedDate)).length === 0 ? (
            <p className="text-sm text-gray-500">No assignments for this date</p>
          ) : (
            <div className="space-y-2">
              {getRotasForDate(new Date(selectedDate)).map((rota) => (
                <div
                  key={rota.id}
                  className="bg-white border border-gray-200 rounded-md p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <FaUser className="text-blue-600 flex-shrink-0" />
                        <button
                          onClick={() => rota.employee?.id && navigate(`/employee/${rota.employee.id}`)}
                          className="font-medium text-gray-900 hover:text-blue-600 hover:underline cursor-pointer text-left truncate"
                        >
                          {rota.employee?.name || 'Unknown Employee'}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <FaBriefcase className="text-gray-400 text-sm flex-shrink-0" />
                        <button
                          onClick={() => rota.shift?.id && navigate(`/shift/${rota.shift.id}`)}
                          className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer text-left truncate"
                        >
                          {rota.shift?.title || 'Shift'}
                        </button>
                      </div>
                      {rota.shift?.start_time && rota.shift?.end_time && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <FaClock className="text-gray-400 text-xs flex-shrink-0" />
                          <span>{rota.shift?.start_time_formatted && rota.shift?.end_time_formatted
                            ? `${rota.shift.start_time_formatted} - ${rota.shift.end_time_formatted}`
                            : formatTimeRange(rota.shift.start_time, rota.shift.end_time, settings)}</span>
                        </div>
                      )}
                      {rota.notes && (
                        <p className="text-sm text-gray-600 mt-2 italic">{rota.notes}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(rota)}
                          className="text-blue-600 hover:text-blue-900 font-medium flex items-center gap-1.5 hover:underline text-sm px-2 py-1"
                          title="Edit assignment"
                        >
                          <FaEdit className="text-sm" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(rota.id)}
                          className="text-red-600 hover:text-red-900 font-medium flex items-center gap-1.5 hover:underline text-sm px-2 py-1"
                          title="Remove assignment"
                        >
                          <FaTrash className="text-sm" />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
