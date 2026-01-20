<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $driver = DB::getDriverName();
        
        // For MySQL/MariaDB, we need to alter the enum
        if ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement("ALTER TABLE employee_shift_limits MODIFY COLUMN limit_type ENUM('total', 'year', 'month', 'week', 'day') NOT NULL");
        } elseif ($driver === 'sqlite') {
            // SQLite doesn't support altering enums, but it also doesn't enforce them strictly
            // SQLite stores enum as TEXT and doesn't validate values, so 'week' will be accepted
            // We just need to ensure the application code handles it correctly
            // No database changes needed for SQLite
        } else {
            // For PostgreSQL and other databases, handle accordingly
            // PostgreSQL uses CHECK constraints, so we'd need to drop and recreate
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert the enum back to original values
        if (DB::getDriverName() === 'mysql' || DB::getDriverName() === 'mariadb') {
            DB::statement("ALTER TABLE employee_shift_limits MODIFY COLUMN limit_type ENUM('total', 'year', 'month', 'day') NOT NULL");
        }
    }
};
