<?php

use App\Models\User;
use App\Modules\Crm\Models\Opportunity;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('crm creates opportunity with chosen lead source and records only real creation activity', function () {
    $user = User::factory()->create([
        'name' => 'Ana Comercial',
        'role' => 'commercial',
    ]);

    $response = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Cerâmica São Miguel Ltda',
        'contact_name' => 'Carlos Mendes',
        'contact_phone' => '(16) 99842-1200',
        'contact_email' => 'carlos@ceramica.com.br',
        'city' => 'Araraquara',
        'state' => 'sp',
        'consumption_kwh' => 5500,
        'lead_source' => 'Parceiro',
        'installation_type' => 'Telhado Metálico',
        'notes' => '<p>Contato inicial:</p><ol><li>Verificar telhado</li><li>Solicitar última fatura</li></ol>',
    ]);

    $response->assertCreated()
        ->assertJsonPath('opportunity.lead_source', 'Parceiro')
        ->assertJsonCount(1, 'opportunity.activities')
        ->assertJsonPath('opportunity.activities.0.type', 'system')
        ->assertJsonPath('opportunity.activities.0.author', 'Ana Comercial');

    expect($response->json('opportunity.activities.0.description'))
        ->toContain('criada na etapa Prospecção')
        ->toContain('Origem: Parceiro');

    expect($response->json('opportunity.activities.0.created_at_iso'))->not->toBeEmpty();
});

test('crm records real history entries for opportunity edits and avoids duplicate entries when unchanged', function () {
    $user = User::factory()->create([
        'name' => 'Paulo Comercial',
        'role' => 'commercial',
    ]);

    $createRes = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Mercado Central',
        'contact_name' => 'Maria Silva',
        'contact_phone' => '(11) 98888-7777',
        'city' => 'Campinas',
        'state' => 'SP',
        'consumption_kwh' => 4000,
        'lead_source' => 'Outbound',
    ])->assertCreated();

    $opportunityId = $createRes->json('opportunity.id');

    // 1. Update multiple fields -> should record a single edit activity summarizing all real changes
    $updateRes = $this->actingAs($user)->putJson("/api/crm/opportunities/{$opportunityId}", [
        'client_name' => 'Supermercado Central Ltda',
        'lead_source' => 'Evento',
        'estimated_value' => 185000,
        'city' => 'Sorocaba',
        'state' => 'SP',
        'distributor' => 'CPFL Piratininga',
        'notes' => '<p><strong>Resumo:</strong></p><ul><li>Enviar proposta até sexta</li></ul>',
    ]);

    $updateRes->assertSuccessful()
        ->assertJsonPath('opportunity.lead_source', 'Evento')
        ->assertJsonCount(2, 'opportunity.activities')
        ->assertJsonPath('opportunity.activities.0.type', 'edit')
        ->assertJsonPath('opportunity.activities.0.author', 'Paulo Comercial');

    $editDescription = $updateRes->json('opportunity.activities.0.description');
    expect($editDescription)
        ->toContain('Nome da oportunidade alterado de "Mercado Central" para "Supermercado Central Ltda".')
        ->toContain('Origem do lead alterada de "Outbound" para "Evento".')
        ->toContain('Localização alterada de Campinas/SP para Sorocaba/SP.')
        ->toContain('Distribuidora definida como "CPFL Piratininga".')
        ->toContain('Notas e observações internas adicionadas.');

    // 2. Re-sending the exact same values -> should NOT create another history entry
    $noChangeRes = $this->actingAs($user)->putJson("/api/crm/opportunities/{$opportunityId}", [
        'client_name' => 'Supermercado Central Ltda',
        'lead_source' => 'Evento',
        'estimated_value' => 185000,
        'city' => 'Sorocaba',
        'state' => 'SP',
        'distributor' => 'CPFL Piratininga',
        'notes' => '<p><strong>Resumo:</strong></p><ul><li>Enviar proposta até sexta</li></ul>',
    ]);

    $noChangeRes->assertSuccessful()
        ->assertJsonCount(2, 'opportunity.activities');
});

test('crm sanitizes rich html notes while preserving safe formatting tags and links', function () {
    $user = User::factory()->create(['role' => 'commercial']);

    $maliciousHtml = '<p><strong>Importante</strong> <script>alert(1)</script></p>'
        .'<ol><li>Item 1</li><li>Item 2 com <a href="https://example.com" onclick="evil()">link</a></li></ol>'
        .'<p><a href="javascript:alert(2)">bad link</a><iframe src="https://evil.test"></iframe></p>';

    $response = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Usina Teste HTML',
        'contact_name' => 'João',
        'contact_phone' => '(16) 99999-0000',
        'city' => 'Ribeirão Preto',
        'state' => 'SP',
        'lead_source' => 'Inbound',
        'notes' => $maliciousHtml,
    ]);

    $response->assertCreated();

    $savedNotes = $response->json('opportunity.notes');
    expect($savedNotes)
        ->toContain('<strong>Importante</strong>')
        ->toContain('<ol><li>Item 1</li>')
        ->toContain('href="https://example.com"')
        ->toContain('rel="noopener noreferrer"')
        ->not->toContain('<script')
        ->not->toContain('alert(1)')
        ->not->toContain('onclick')
        ->not->toContain('javascript:')
        ->not->toContain('<iframe');
});

test('crm persists manual notes and attachment activities and hydrates real history on crm page', function () {
    Storage::fake('r2');
    config(['filesystems.uploads_disk' => 'r2']);

    $user = User::factory()->create([
        'name' => 'Mariana Vendas',
        'role' => 'commercial',
    ]);

    $createRes = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Fazenda Boa Vista',
        'contact_name' => 'Roberto Lima',
        'contact_phone' => '(16) 98123-4567',
        'city' => 'Franca',
        'state' => 'SP',
        'lead_source' => 'Indicação',
    ])->assertCreated();

    $opportunityId = $createRes->json('opportunity.id');

    // Manual note in timeline
    $noteRes = $this->actingAs($user)->postJson("/api/crm/opportunities/{$opportunityId}/activities", [
        'description' => 'Cliente confirmou visita técnica para terça-feira às 14h.',
        'type' => 'note',
    ]);

    $noteRes->assertCreated()
        ->assertJsonPath('activity.author', 'Mariana Vendas')
        ->assertJsonPath('activity.type', 'note')
        ->assertJsonPath('activity.description', 'Cliente confirmou visita técnica para terça-feira às 14h.');

    // Upload & delete attachment both log real activities and return them
    $file = UploadedFile::fake()->create('fatura-maio.pdf', 64, 'application/pdf');
    $uploadRes = $this->actingAs($user)->post("/api/crm/opportunities/{$opportunityId}/attachments", [
        'file' => $file,
    ], ['Accept' => 'application/json']);

    $uploadRes->assertCreated()
        ->assertJsonPath('activity.type', 'attachment')
        ->assertJsonPath('activity.description', 'Anexo enviado (fatura-maio.pdf).');

    $attachmentId = $uploadRes->json('attachment.id');

    $deleteRes = $this->actingAs($user)->deleteJson("/api/crm/opportunities/{$opportunityId}/attachments/{$attachmentId}");

    $deleteRes->assertSuccessful()
        ->assertJsonPath('activity.type', 'attachment')
        ->assertJsonPath('activity.description', 'Anexo removido (fatura-maio.pdf).');

    // Inertia CRM page hydrates all 4 real activities (creation + manual note + upload + delete)
    $this->actingAs($user)
        ->get('/crm')
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Crm/Index')
            ->has('initialOpportunities', 1)
            ->where('initialOpportunities.0.lead_source', 'Indicação')
            ->has('initialOpportunities.0.activities', 4)
            ->where('initialOpportunities.0.activities.0.description', 'Anexo removido (fatura-maio.pdf).')
        );

    expect(Opportunity::findOrFail($opportunityId)->activities()->count())->toBe(4);
});
