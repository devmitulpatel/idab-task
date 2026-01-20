<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('employee_shift_limits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->nullable()->constrained('employees')->onDelete('cascade');
            $table->enum('limit_type', ['total', 'year', 'month', 'day']);
            $table->integer('limit_value');
            $table->boolean('enabled')->default(true);
            $table->timestamps();
            
            // Unique constraint: employee_id can be null for global defaults
            // For global defaults, only one of each limit_type is allowed
            // For employee-specific, only one of each limit_type per employee
            $table->unique(['employee_id', 'limit_type']);
            
            // Indexes for performance
            $table->index('employee_id');
            $table->index('limit_type');
            $table->index('enabled');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_shift_limits');
    }
};
