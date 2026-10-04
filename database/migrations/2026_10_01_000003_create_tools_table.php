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
        // 1. Ferramentas e Equipamentos Patrimoniais
        Schema::create('tools', function (Blueprint $table) {
            $table->id();
            $table->string('patrimony_code')->unique();
            $table->string('name');
            $table->string('category')->index();
            $table->string('serial_number')->nullable();
            $table->string('status')->default('available')->index(); // available, in_field, maintenance
            $table->foreignId('current_holder_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedBigInteger('current_responsibility_term_id')->nullable()->index();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 2. Termos de Responsabilidade e Custódia
        Schema::create('responsibility_terms', function (Blueprint $table) {
            $table->id();
            $table->string('term_number')->unique();
            $table->foreignId('issuer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('requester_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('requester_name');
            $table->string('requester_document')->nullable();
            $table->string('destination_type')->default('internal'); // project, internal, other
            $table->foreignId('project_id')->nullable()->constrained('projects')->nullOnDelete();
            $table->text('destination_notes')->nullable();
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamp('expected_return_at')->nullable();
            $table->string('status')->default('active')->index(); // active, returned, partial
            $table->string('pdf_path')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Foreign key para termo ativo na ferramenta
        Schema::table('tools', function (Blueprint $table) {
            $table->foreign('current_responsibility_term_id')
                ->references('id')
                ->on('responsibility_terms')
                ->nullOnDelete();
        });

        // 3. Itens do Termo de Responsabilidade
        Schema::create('responsibility_term_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('responsibility_term_id')->constrained('responsibility_terms')->cascadeOnDelete();
            $table->foreignId('tool_id')->constrained('tools')->cascadeOnDelete();
            $table->string('status')->default('in_field')->index(); // in_field, returned_intact, returned_damaged
            $table->timestamp('returned_at')->nullable();
            $table->text('damage_notes')->nullable();
            $table->timestamps();

            $table->index(['responsibility_term_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('responsibility_term_items');

        if (Schema::hasTable('tools')) {
            Schema::table('tools', function (Blueprint $table) {
                $table->dropForeign(['current_responsibility_term_id']);
            });
        }

        Schema::dropIfExists('responsibility_terms');
        Schema::dropIfExists('tools');
    }
};
