<?php

use App\Models\User;
use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Projects\Models\Project;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('crm persists opportunities, stage transitions, archive state and stores attachments in cloudflare r2', function () {
    Storage::fake('r2');
    config(['filesystems.uploads_disk' => 'r2']);

    $user = User::factory()->create(['role' => 'super_admin']);

    // 1. Create opportunity
    $createRes = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Fazenda Aurora Solar',
        'contact_name' => 'João Mendes',
        'contact_phone' => '(16) 99999-1234',
        'contact_email' => 'joao@aurora.com.br',
        'city' => 'Ribeirão Preto',
        'state' => 'sp',
        'consumption_kwh' => 12000,
        'installation_type' => 'Solo',
        'notes' => 'Prioridade comercial',
    ]);

    $createRes->assertCreated()
        ->assertJsonPath('opportunity.client_name', 'Fazenda Aurora Solar')
        ->assertJsonPath('opportunity.state', 'SP')
        ->assertJsonPath('opportunity.is_archived', false);

    $opportunityId = $createRes->json('opportunity.id');

    // 2. Stage transition
    $this->actingAs($user)->patchJson("/api/crm/opportunities/{$opportunityId}/stage", [
        'stage' => 'Negociação',
    ])->assertOk()
        ->assertJsonPath('opportunity.stage', 'Negociação');

    // 3. Archive & unarchive
    $this->actingAs($user)->patchJson("/api/crm/opportunities/{$opportunityId}/archive", [
        'is_archived' => true,
    ])->assertOk()
        ->assertJsonPath('opportunity.is_archived', true);

    $this->actingAs($user)->patchJson("/api/crm/opportunities/{$opportunityId}/archive", [
        'is_archived' => false,
    ])->assertOk()
        ->assertJsonPath('opportunity.is_archived', false);

    // 4. Activity note
    $this->actingAs($user)->postJson("/api/crm/opportunities/{$opportunityId}/activities", [
        'description' => 'Proposta enviada por WhatsApp',
    ])->assertCreated();

    // 5. Upload attachment to Cloudflare R2
    $file = UploadedFile::fake()->create('conta-energia-aurora.pdf', 120, 'application/pdf');
    $uploadRes = $this->actingAs($user)->post("/api/crm/opportunities/{$opportunityId}/attachments", [
        'file' => $file,
        'category' => 'Conta de Luz',
    ], ['Accept' => 'application/json']);

    $uploadRes->assertCreated()
        ->assertJsonPath('attachment.name', 'conta-energia-aurora.pdf')
        ->assertJsonPath('attachment.storage_disk', 'r2');

    $attachmentId = $uploadRes->json('attachment.id');
    $opportunity = Opportunity::with('attachments')->findOrFail($opportunityId);
    $storedPath = $opportunity->attachments->first()->storage_path;

    Storage::disk('r2')->assertExists($storedPath);

    // 6. Stream/download attachment from R2
    $this->actingAs($user)
        ->get("/api/crm/opportunities/{$opportunityId}/attachments/{$attachmentId}?inline=1")
        ->assertOk();

    // 7. Delete attachment removes from R2 and DB
    $this->actingAs($user)
        ->deleteJson("/api/crm/opportunities/{$opportunityId}/attachments/{$attachmentId}")
        ->assertOk();

    Storage::disk('r2')->assertMissing($storedPath);
    expect($opportunity->fresh()->attachments)->toHaveCount(0);
});

test('projects persist edits, status transitions and attachments in cloudflare r2', function () {
    Storage::fake('r2');
    config(['filesystems.uploads_disk' => 'r2']);

    $user = User::factory()->create(['role' => 'super_admin']);

    $createRes = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Parque Verde',
        'power_kwp' => 150.5,
        'city' => 'Campinas',
        'state' => 'SP',
        'status' => 'Engenharia',
    ]);

    $createRes->assertCreated()
        ->assertJsonPath('project.client_name', 'Usina Parque Verde')
        ->assertJsonPath('project.power_kwp', 150.5);

    $projectId = $createRes->json('project.id');

    $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'distributor' => 'CPFL Paulista',
        'homologation_protocol' => 'PROT-2026-999',
        'checklist' => [
            ['id' => 1, 'title' => 'Vistoria', 'stage' => 'Engenharia', 'done' => true],
        ],
    ])->assertOk()
        ->assertJsonPath('project.distributor', 'CPFL Paulista')
        ->assertJsonPath('project.homologation_protocol', 'PROT-2026-999');

    $file = UploadedFile::fake()->create('art-usina.pdf', 80, 'application/pdf');
    $uploadRes = $this->actingAs($user)->post("/api/projects/{$projectId}/attachments", [
        'file' => $file,
        'category' => 'Projeto / ART',
    ], ['Accept' => 'application/json']);

    $uploadRes->assertCreated()
        ->assertJsonPath('attachment.storage_disk', 'r2');

    $project = Project::with('attachments')->findOrFail($projectId);
    Storage::disk('r2')->assertExists($project->attachments->first()->storage_path);
});

test('rdo submits report and stores field photos in cloudflare r2', function () {
    Storage::fake('r2');
    config(['filesystems.uploads_disk' => 'r2']);

    $user = User::factory()->create(['role' => 'super_admin']);
    $project = Project::create([
        'code' => 'USI-RDO-01',
        'client_name' => 'Usina Campo Forte',
        'power_kwp' => 200,
        'status' => 'Em Obra',
    ]);

    $milestone = ConstructionMilestone::create([
        'project_id' => $project->id,
        'title' => 'Montagem de Estruturas',
        'weight_percentage' => 50,
        'progress_percentage' => 40,
        'order_index' => 1,
    ]);

    $photo = UploadedFile::fake()->create('canteiro-fileira-a.jpg', 240, 'image/jpeg');

    $submitRes = $this->actingAs($user)->post('/api/construction/rdo', [
        'project_id' => $project->id,
        'report_date' => '2026-11-25',
        'weather_morning' => 'Ensolarado',
        'weather_afternoon' => 'Nublado',
        'headcount' => 12,
        'completed_services' => 'Instalação de 80 módulos e cabeamento CC.',
        'photo_files' => [$photo],
        'photo_captions' => ['Fileira A instalada'],
    ], ['Accept' => 'application/json']);

    $submitRes->assertCreated()
        ->assertJsonPath('report.status', 'Submetido')
        ->assertJsonPath('report.photos.0.storage_disk', 'r2');

    $reportId = $submitRes->json('report.id');
    $photoId = $submitRes->json('report.photos.0.id');

    $this->actingAs($user)
        ->get("/api/construction/rdo/{$reportId}/photos/{$photoId}")
        ->assertOk();

    $this->actingAs($user)
        ->patchJson("/api/construction/milestones/{$milestone->id}", [
            'progress_percentage' => 75,
        ])->assertOk()
        ->assertJsonPath('milestone.progress_percentage', 75);

    $this->actingAs($user)
        ->postJson("/api/construction/rdo/{$reportId}/review", [
            'action' => 'approve',
            'notes' => 'Excelente avanço',
        ])->assertOk()
        ->assertJsonPath('status', 'Aprovado');
});

test('inventory page hydrates real items from database', function () {
    InventoryItem::create([
        'description' => 'Cabo Solar 6mm Vermelho',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'current_quantity' => 300,
        'minimum_quantity' => 50,
        'average_unit_cost' => 4.8,
    ]);

    $this->get('/demo/inventory')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Inventory/Index')
            ->has('initialItems', 1)
            ->where('initialItems.0.description', 'Cabo Solar 6mm Vermelho')
        );
});

test('large file presign confirm flow validates prefix and persists r2 attachment metadata', function () {
    Storage::fake('r2');
    config(['filesystems.uploads_disk' => 'r2']);

    $user = User::factory()->create(['role' => 'super_admin']);
    $opportunity = Opportunity::create([
        'code' => 'CRM-2026-999',
        'title' => 'Usina Grande Porte',
        'client_name' => 'Usina Grande Porte',
        'stage' => 'Prospecção',
    ]);

    // When R2 credentials are absent locally, presign gracefully falls back to direct mode
    $this->actingAs($user)
        ->postJson("/api/crm/opportunities/{$opportunity->id}/attachments/presign", [
            'filename' => 'prancha-15mb.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 15 * 1024 * 1024,
        ])
        ->assertOk()
        ->assertJsonPath('mode', 'direct');

    // Simulating object uploaded directly to R2 under the opportunity prefix
    $validPath = "crm/opportunities/{$opportunity->id}/20261125-prancha-15mb.pdf";
    Storage::disk('r2')->put($validPath, 'PDF_BINARY_CONTENT');

    $this->actingAs($user)
        ->postJson("/api/crm/opportunities/{$opportunity->id}/attachments/confirm", [
            'storage_path' => $validPath,
            'storage_disk' => 'r2',
            'name' => 'prancha-15mb.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 15 * 1024 * 1024,
            'category' => 'Documento / PDF',
        ])
        ->assertCreated()
        ->assertJsonPath('attachment.name', 'prancha-15mb.pdf')
        ->assertJsonPath('attachment.storage_disk', 'r2');

    // Reject path traversal / cross-opportunity prefix
    $this->actingAs($user)
        ->postJson("/api/crm/opportunities/{$opportunity->id}/attachments/confirm", [
            'storage_path' => 'crm/opportunities/999999/other.pdf',
            'storage_disk' => 'r2',
            'name' => 'other.pdf',
            'size_bytes' => 1024,
        ])
        ->assertUnprocessable();
});
