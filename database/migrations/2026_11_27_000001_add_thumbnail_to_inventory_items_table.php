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
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->string('thumbnail_disk', 40)->nullable()->after('notes');
            $table->string('thumbnail_path')->nullable()->after('thumbnail_disk');
            $table->text('thumbnail_source_url')->nullable()->after('thumbnail_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropColumn([
                'thumbnail_disk',
                'thumbnail_path',
                'thumbnail_source_url',
            ]);
        });
    }
};
