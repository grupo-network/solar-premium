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
        if (! Schema::hasColumn('projects', 'responsible_engineer_name')) {
            Schema::table('projects', function (Blueprint $table) {
                $table->string('responsible_engineer_name')->nullable()->after('responsible_engineer_id');
            });
        }

        if (! Schema::hasTable('project_activities')) {
            Schema::create('project_activities', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('type')->default('note');
                $table->text('description');
                $table->timestamps();

                $table->index(['project_id', 'created_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_activities');

        if (Schema::hasColumn('projects', 'responsible_engineer_name')) {
            Schema::table('projects', function (Blueprint $table) {
                $table->dropColumn('responsible_engineer_name');
            });
        }
    }
};
