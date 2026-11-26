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
        Schema::table('opportunities', function (Blueprint $table) {
            $table->unsignedInteger('module_count')->nullable()->after('estimated_kwp');
            $table->unsignedInteger('module_power_w')->nullable()->after('module_count');
            $table->unsignedInteger('inverter_count')->nullable()->after('module_power_w');
        });

        Schema::table('commercial_proposals', function (Blueprint $table) {
            $table->unsignedInteger('inverter_count')->default(1)->after('inverter_brand');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('commercial_proposals', function (Blueprint $table) {
            $table->dropColumn('inverter_count');
        });

        Schema::table('opportunities', function (Blueprint $table) {
            $table->dropColumn([
                'module_count',
                'module_power_w',
                'inverter_count',
            ]);
        });
    }
};
