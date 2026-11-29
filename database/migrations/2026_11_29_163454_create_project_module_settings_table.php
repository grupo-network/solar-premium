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
        if (! Schema::hasTable('project_module_settings')) {
            Schema::create('project_module_settings', function (Blueprint $table) {
                $table->id();
                $table->string('scope_key', 60)->unique()->default('default');
                $table->json('kanban_columns');
                $table->json('default_checklist');
                $table->json('homologation_stages');
                $table->json('distributors');
                $table->json('field_teams');
                $table->json('installation_types');
                $table->json('attachment_categories');
                $table->json('card_display');
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_module_settings');
    }
};
