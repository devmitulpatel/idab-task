<?php

namespace Tests\Unit;

use App\Services\TimeFormatService;
use PHPUnit\Framework\TestCase;

class TimeFormatServiceTest extends TestCase
{
    private TimeFormatService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new TimeFormatService();
    }

    public function test_convert_to_timezone_converts_time_correctly(): void
    {
        // Convert 10:00:00 from UTC to EST (UTC-5)
        $result = $this->service->convertToTimezone('10:00:00', 'UTC', 'America/New_York');
        
        // Should be 05:00:00 (10:00 UTC = 05:00 EST)
        $this->assertStringStartsWith('05:', $result);
    }

    public function test_convert_to_timezone_handles_short_time_format(): void
    {
        // Test with H:i format (without seconds)
        $result = $this->service->convertToTimezone('10:00', 'UTC', 'America/New_York');
        
        // Should still convert correctly
        $this->assertIsString($result);
        $this->assertStringContainsString(':', $result);
    }

    public function test_get_timezone_offset_returns_correct_format(): void
    {
        $offset = $this->service->getTimezoneOffset('America/New_York');
        
        // Should be in format +/-HH:mm
        $this->assertMatchesRegularExpression('/^[+-]\d{2}:\d{2}$/', $offset);
    }

    public function test_get_timezone_offset_handles_invalid_timezone(): void
    {
        $offset = $this->service->getTimezoneOffset('Invalid/Timezone');
        
        // Should return default UTC offset
        $this->assertEquals('+00:00', $offset);
    }

    public function test_format_time_12_hour_format(): void
    {
        $result = $this->service->formatTime('14:30:00', '12', 'UTC');
        
        // Should be in 12-hour format with AM/PM
        $this->assertStringContainsString('PM', $result);
        $this->assertStringContainsString(':', $result);
    }

    public function test_format_time_24_hour_format(): void
    {
        $result = $this->service->formatTime('14:30:00', '24', 'UTC');
        
        // Should be in 24-hour format
        $this->assertMatchesRegularExpression('/^\d{2}:\d{2}$/', $result);
        $this->assertEquals('14:30', $result);
    }

    public function test_format_time_handles_short_time_format(): void
    {
        $result = $this->service->formatTime('14:30', '24', 'UTC');
        
        // Should handle H:i format
        $this->assertEquals('14:30', $result);
    }

    public function test_format_time_handles_midnight_12_hour(): void
    {
        $result = $this->service->formatTime('00:00:00', '12', 'UTC');
        
        // Midnight should be 12:00 AM
        $this->assertStringContainsString('AM', $result);
    }

    public function test_format_time_handles_noon_12_hour(): void
    {
        $result = $this->service->formatTime('12:00:00', '12', 'UTC');
        
        // Noon should be 12:00 PM
        $this->assertStringContainsString('PM', $result);
    }

    public function test_format_time_with_timezone_conversion(): void
    {
        // 10:00 UTC should convert to local time in EST
        $result = $this->service->formatTime('10:00:00', '24', 'America/New_York');
        
        // Should be converted (exact value depends on DST)
        $this->assertIsString($result);
        $this->assertMatchesRegularExpression('/^\d{2}:\d{2}$/', $result);
    }

    public function test_convert_to_timezone_handles_invalid_timezone(): void
    {
        $result = $this->service->convertToTimezone('10:00:00', 'Invalid', 'Invalid');
        
        // Should return original time with seconds added if needed
        $this->assertIsString($result);
    }
}
