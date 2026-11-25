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
        if (Schema::hasColumn('inventory_items', 'code')) {
            Schema::table('inventory_items', function (Blueprint $table) {
                $table->dropUnique('inventory_items_code_unique');
            });

            Schema::table('inventory_items', function (Blueprint $table) {
                $table->dropColumn('code');
            });
        }

        if (Schema::hasColumn('tools', 'patrimony_code')) {
            Schema::table('tools', function (Blueprint $table) {
                $table->dropUnique('tools_patrimony_code_unique');
            });

            Schema::table('tools', function (Blueprint $table) {
                $table->dropColumn('patrimony_code');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('inventory_items', 'code')) {
            Schema::table('inventory_items', function (Blueprint $table) {
                $table->string('code')->nullable()->unique()->after('id');
            });
        }

        if (! Schema::hasColumn('tools', 'patrimony_code')) {
            Schema::table('tools', function (Blueprint $table) {
                $table->string('patrimony_code')->nullable()->unique()->after('id');
            });
        }
    }
};
