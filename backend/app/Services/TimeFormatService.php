<?php

namespace App\Services;

use Carbon\Carbon;

class TimeFormatService
{
    /**
     * Convert time from one timezone to another.
     *
     * @param string $time Time in format 'H:i:s' or 'H:i'
     * @param string $fromTimezone Source timezone (IANA identifier)
     * @param string $toTimezone Target timezone (IANA identifier)
     * @return string Converted time in 'H:i:s' format
     */
    public function convertToTimezone(string $time, string $fromTimezone, string $toTimezone): string
    {
        try {
            // Parse time and create Carbon instance with source timezone
            $dateTime = Carbon::createFromFormat('H:i:s', $time . (strlen($time) === 5 ? ':00' : ''), $fromTimezone);
            
            // Convert to target timezone
            $converted = $dateTime->setTimezone($toTimezone);
            
            return $converted->format('H:i:s');
        } catch (\Exception $e) {
            // If conversion fails, return original time
            return strlen($time) === 5 ? $time . ':00' : $time;
        }
    }

    /**
     * Get UTC offset for a timezone.
     *
     * @param string $timezone IANA timezone identifier
     * @return string UTC offset in format '+HH:mm' or '-HH:mm'
     */
    public function getTimezoneOffset(string $timezone): string
    {
        try {
            $carbon = Carbon::now($timezone);
            $offsetMinutes = $carbon->utcOffset();
            $hours = (int) ($offsetMinutes / 60);
            $minutes = abs($offsetMinutes % 60);
            $sign = $hours >= 0 ? '+' : '-';
            
            return sprintf('%s%02d:%02d', $sign, abs($hours), $minutes);
        } catch (\Exception $e) {
            return '+00:00';
        }
    }

    /**
     * Format time according to format and timezone.
     *
     * @param string $time Time in format 'H:i:s' or 'H:i'
     * @param string $format '12' or '24'
     * @param string $timezone IANA timezone identifier
     * @return string Formatted time string
     */
    public function formatTime(string $time, string $format, string $timezone): string
    {
        try {
            // Ensure time is in H:i:s format
            $timeStr = strlen($time) === 5 ? $time . ':00' : $time;
            
            // Parse time components
            $parts = explode(':', $timeStr);
            $hours = (int) ($parts[0] ?? 0);
            $minutes = (int) ($parts[1] ?? 0);
            $seconds = (int) ($parts[2] ?? 0);
            
            // Times are stored in UTC in the database, so we need to interpret them as UTC
            // and convert to the target timezone
            // Create a Carbon instance for today at the specified UTC time
            $carbon = Carbon::today('UTC')->setTime($hours, $minutes, $seconds);
            
            // Convert to target timezone
            $carbon->setTimezone($timezone);
            
            // Format according to format preference
            if ($format === '12') {
                return $carbon->format('g:i A');
            }
            
            return $carbon->format('H:i');
        } catch (\Exception $e) {
            // Fallback: just format the time without timezone conversion
            try {
                $timeStr = strlen($time) === 5 ? $time . ':00' : $time;
                $parts = explode(':', $timeStr);
                $hours = (int) ($parts[0] ?? 0);
                $minutes = (int) ($parts[1] ?? 0);
                
                if ($format === '12') {
                    $period = $hours >= 12 ? 'PM' : 'AM';
                    $hours12 = $hours === 0 ? 12 : ($hours > 12 ? $hours - 12 : $hours);
                    return sprintf('%d:%02d %s', $hours12, $minutes, $period);
                }
                
                return sprintf('%02d:%02d', $hours, $minutes);
            } catch (\Exception $e2) {
                return $time;
            }
        }
    }
}
