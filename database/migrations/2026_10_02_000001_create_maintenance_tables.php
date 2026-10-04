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
        // 1. Contratos de Manutenção (O&M)
        Schema::create('maintenance_contracts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->nullable()->constrained('teams')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('contract_number')->unique();
            $table->string('client_name');
            $table->string('periodicity')->default('trimestral'); // mensal, trimestral, semestral, anual
            $table->json('scope')->nullable(); // lavagem_modulos, termografia, reaperto_conexoes, testes_isolamento, inspecao_inversores
            $table->decimal('recurring_value', 12, 2)->default(0);
            $table->date('start_date');
            $table->date('renewal_date');
            $table->string('status')->default('ativo')->index(); // ativo, suspenso, cancelado, vencido
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['team_id', 'status']);
            $table->index(['project_id', 'renewal_date']);
        });

        // 2. Agenda de Visitas Preventivas e Corretivas
        Schema::create('maintenance_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->nullable()->constrained('teams')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('contract_id')->nullable()->constrained('maintenance_contracts')->nullOnDelete();
            $table->string('type')->default('preventiva'); // preventiva, corretiva
            $table->date('scheduled_date')->index();
            $table->string('technician_name')->index();
            $table->string('status')->default('agendada')->index(); // agendada, em_andamento, realizada, cancelada
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['team_id', 'scheduled_date']);
        });

        // 3. Chamados Corretivos (com SLA)
        Schema::create('support_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->nullable()->constrained('teams')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('ticket_number')->unique();
            $table->string('title');
            $table->text('description');
            $table->string('origin_channel')->default('whatsapp'); // whatsapp, telefone, email, monitoramento
            $table->string('priority')->default('media')->index(); // baixa, media, alta, critica
            $table->timestamp('sla_due_at')->index();
            $table->string('assigned_to')->nullable();
            $table->string('status')->default('aberto')->index(); // aberto, em_atendimento, resolvido, cancelado
            $table->text('resolution_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['team_id', 'status', 'priority']);
        });

        // 4. Relatórios Técnicos de Visita (Laudo)
        Schema::create('technical_visit_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->nullable()->constrained('teams')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('visit_id')->nullable()->constrained('maintenance_visits')->nullOnDelete();
            $table->foreignId('ticket_id')->nullable()->constrained('support_tickets')->nullOnDelete();
            $table->string('technician_name');
            $table->date('visit_date');
            $table->json('checklist')->nullable(); // itens verificados
            $table->json('measurements')->nullable(); // grandezas elétricas e dados técnicos
            $table->text('observations')->nullable();
            $table->string('status')->default('finalizado')->index(); // rascunho, finalizado
            $table->timestamps();

            $table->index(['team_id', 'visit_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('technical_visit_reports');
        Schema::dropIfExists('support_tickets');
        Schema::dropIfExists('maintenance_visits');
        Schema::dropIfExists('maintenance_contracts');
    }
};
