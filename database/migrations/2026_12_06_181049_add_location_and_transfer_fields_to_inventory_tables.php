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
            $table->string('location', 32)->default('internal')->after('unit');
            $table->index(['location', 'category'], 'inventory_items_location_category_index');
        });

        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->string('location', 32)->default('internal')->after('type');
            $table->string('counterparty_location', 32)->nullable()->after('location');
            $table->foreignId('counterparty_item_id')
                ->nullable()
                ->after('counterparty_location')
                ->constrained('inventory_items')
                ->nullOnDelete();
            $table->string('responsible_name', 150)->nullable()->after('other_destination_notes');

            $table->index(['location', 'type'], 'inventory_movements_location_type_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->dropIndex('inventory_movements_location_type_index');
            $table->dropConstrainedForeignId('counterparty_item_id');
            $table->dropColumn(['location', 'counterparty_location', 'responsible_name']);
        });

        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropIndex('inventory_items_location_category_index');
            $table->dropColumn('location');
        });
    }
};
