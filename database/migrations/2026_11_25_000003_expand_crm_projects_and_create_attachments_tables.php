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
            $table->string('code')->nullable()->unique()->after('id');
            $table->string('city')->nullable()->after('client_name');
            $table->string('state', 10)->nullable()->after('city');
            $table->decimal('consumption_kwh', 12, 2)->default(0)->after('state');
            $table->decimal('estimated_kwp', 10, 2)->default(0)->after('consumption_kwh');
            $table->decimal('estimated_value', 14, 2)->default(0)->after('estimated_kwp');
            $table->string('stage')->default('Prospecção')->index()->after('estimated_value');
            $table->string('lead_source')->default('Inbound')->after('stage');
            $table->string('contact_name')->nullable()->after('lead_source');
            $table->string('contact_phone')->nullable()->after('contact_name');
            $table->string('contact_email')->nullable()->after('contact_phone');
            $table->string('distributor')->nullable()->after('consumer_unit_code');
            $table->string('tariff_class')->nullable()->after('distributor');
            $table->string('contracted_demand')->nullable()->after('tariff_class');
            $table->string('installation_type')->nullable()->after('contracted_demand');
            $table->text('notes')->nullable()->after('installation_type');
            $table->boolean('is_archived')->default(false)->index()->after('notes');
            $table->foreignId('sales_rep_id')->nullable()->after('is_archived')->constrained('users')->nullOnDelete();
        });

        Schema::create('opportunity_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('opportunity_id')->constrained('opportunities')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('category')->default('Outro');
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size_bytes')->default(0);
            $table->string('storage_disk')->default('r2');
            $table->string('storage_path');
            $table->timestamps();

            $table->index(['opportunity_id', 'created_at']);
        });

        Schema::create('opportunity_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('opportunity_id')->constrained('opportunities')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type')->default('note');
            $table->text('description');
            $table->timestamps();

            $table->index(['opportunity_id', 'created_at']);
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->string('distributor')->nullable()->after('state');
            $table->string('installation_type')->nullable()->after('distributor');
            $table->string('inverter_spec')->nullable()->after('installation_type');
            $table->string('module_spec')->nullable()->after('inverter_spec');
            $table->string('homologation_protocol')->nullable()->after('module_spec');
            $table->string('homologation_stage')->nullable()->after('homologation_protocol');
            $table->string('field_team')->nullable()->after('homologation_stage');
            $table->date('scheduled_start')->nullable()->after('field_team');
            $table->date('expected_delivery')->nullable()->after('scheduled_start');
            $table->text('notes')->nullable()->after('expected_delivery');
            $table->json('checklist')->nullable()->after('notes');
        });

        Schema::create('project_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('category')->default('Outro');
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size_bytes')->default(0);
            $table->string('storage_disk')->default('r2');
            $table->string('storage_path');
            $table->timestamps();

            $table->index(['project_id', 'created_at']);
        });

        Schema::table('rdo_photos', function (Blueprint $table) {
            $table->string('storage_disk')->default('r2')->after('daily_work_report_id');
            $table->string('original_name')->nullable()->after('photo_path');
            $table->string('mime_type')->nullable()->after('original_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rdo_photos', function (Blueprint $table) {
            $table->dropColumn(['storage_disk', 'original_name', 'mime_type']);
        });

        Schema::dropIfExists('project_attachments');

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn([
                'distributor',
                'installation_type',
                'inverter_spec',
                'module_spec',
                'homologation_protocol',
                'homologation_stage',
                'field_team',
                'scheduled_start',
                'expected_delivery',
                'notes',
                'checklist',
            ]);
        });

        Schema::dropIfExists('opportunity_activities');
        Schema::dropIfExists('opportunity_attachments');

        Schema::table('opportunities', function (Blueprint $table) {
            $table->dropConstrainedForeignId('sales_rep_id');
            $table->dropUnique(['code']);
            $table->dropIndex(['stage']);
            $table->dropIndex(['is_archived']);
            $table->dropColumn([
                'code',
                'city',
                'state',
                'consumption_kwh',
                'estimated_kwp',
                'estimated_value',
                'stage',
                'lead_source',
                'contact_name',
                'contact_phone',
                'contact_email',
                'distributor',
                'tariff_class',
                'contracted_demand',
                'installation_type',
                'notes',
                'is_archived',
            ]);
        });
    }
};
