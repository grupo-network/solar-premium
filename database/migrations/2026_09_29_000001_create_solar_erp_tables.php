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
        // 1. Leads
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('contact')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('stage')->default('Novo');
            $table->foreignId('commercial_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // 2. Opportunities
        Schema::create('opportunities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->nullOnDelete();
            $table->string('title');
            $table->string('status')->default('Em Aberto');
            $table->string('client_name')->nullable();
            $table->string('consumer_unit_code')->nullable();
            $table->timestamps();
        });

        // 3. Consumer Units
        Schema::create('consumer_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->nullOnDelete();
            $table->foreignId('opportunity_id')->nullable()->constrained('opportunities')->nullOnDelete();
            $table->string('distributor');
            $table->string('code');
            $table->string('tariff_class')->nullable();
            $table->decimal('avg_consumption_kwh', 10, 2);
            $table->decimal('sun_peak_hours', 5, 2)->default(4.50);
            $table->decimal('performance_ratio', 5, 2)->default(0.78);
            $table->timestamps();
        });

        // 4. Commercial Proposals
        Schema::create('commercial_proposals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('opportunity_id')->nullable()->constrained('opportunities')->nullOnDelete();
            $table->foreignId('lead_id')->nullable()->constrained('leads')->nullOnDelete();
            $table->string('code')->nullable();
            $table->string('option_name');
            $table->decimal('system_kwp', 10, 2)->default(0);
            $table->decimal('estimated_monthly_generation_kwh', 10, 2)->nullable();
            $table->string('module_brand')->nullable();
            $table->integer('module_count')->nullable();
            $table->string('inverter_brand')->nullable();
            $table->string('inverter_model')->nullable();
            $table->string('inverter_type')->nullable();
            $table->decimal('total_amount', 12, 2)->nullable();
            $table->string('status')->default('Em Analise');
            $table->string('pdf_path')->nullable();
            $table->json('proposal_data')->nullable();
            $table->timestamps();
        });

        // 5. Projects (Central Entity)
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('client_name');
            $table->foreignId('consumer_unit_id')->nullable()->constrained('consumer_units')->nullOnDelete();
            $table->string('consumer_unit_code')->nullable();
            $table->foreignId('approved_proposal_id')->nullable()->constrained('commercial_proposals')->nullOnDelete();
            $table->foreignId('opportunity_id')->nullable()->constrained('opportunities')->nullOnDelete();
            $table->foreignId('responsible_engineer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('power_kwp', 10, 2)->default(0);
            $table->string('status')->default('Em Engenharia');
            $table->string('address')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->timestamps();

            $table->index(['responsible_engineer_id', 'status']);
        });

        // 6. Project Engineers (Access Pivot)
        Schema::create('project_engineers', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->primary(['project_id', 'user_id']);
            $table->timestamps();
        });

        // 7. Project Audit Logs
        Schema::create('project_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('previous_status')->nullable();
            $table->string('new_status');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['project_id', 'created_at']);
        });

        // 8. Technical Documents
        Schema::create('technical_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('title');
            $table->string('document_type')->default('prancha');
            $table->timestamps();
        });

        // 9. Technical Revisions
        Schema::create('technical_revisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('technical_document_id')->constrained('technical_documents')->cascadeOnDelete();
            $table->string('revision_code');
            $table->boolean('is_current')->default(false);
            $table->string('status')->default('Vigente');
            $table->string('file_path');
            $table->bigInteger('file_size_bytes')->nullable();
            $table->string('mime_type')->nullable();
            $table->text('change_notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['technical_document_id', 'revision_code']);
            $table->index(['technical_document_id', 'is_current']);
        });

        // 10. Homologation Processes
        Schema::create('homologation_processes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('distributor');
            $table->string('current_stage')->default('Analise de Acesso');
            $table->boolean('is_in_requirement')->default(false);
            $table->timestamp('deadline_at')->nullable();
            $table->string('official_letter_path')->nullable();
            $table->text('requirement_notes')->nullable();
            $table->timestamps();

            $table->index(['project_id', 'is_in_requirement']);
        });

        // 11. Construction Milestones
        Schema::create('construction_milestones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->nullable()->constrained('projects')->cascadeOnDelete();
            $table->string('title');
            $table->decimal('weight_percentage', 5, 2);
            $table->decimal('progress_percentage', 5, 2)->default(0);
            $table->date('due_date')->nullable();
            $table->integer('order_index')->default(0);
            $table->timestamps();

            $table->index(['project_id', 'order_index']);
        });

        // 12. Daily Work Reports (RDO)
        Schema::create('daily_work_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('submitted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('report_date');
            $table->string('weather_morning');
            $table->string('weather_afternoon');
            $table->integer('headcount');
            $table->text('completed_services');
            $table->string('status')->default('Submetido');
            $table->text('review_notes')->nullable();
            $table->timestamps();

            $table->index(['project_id', 'report_date']);
        });

        // 13. RDO Photos
        Schema::create('rdo_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('daily_work_report_id')->constrained('daily_work_reports')->cascadeOnDelete();
            $table->string('photo_path');
            $table->string('caption')->nullable();
            $table->integer('size_kb')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Safe rollback down
    }
};
