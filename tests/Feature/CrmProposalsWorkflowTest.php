<?php

use App\Models\User;
use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use Inertia\Testing\AssertableInertia as Assert;

test('new opportunity starts with zero proposals and persists manual module and inverter counts with history', function () {
    $user = User::factory()->create([
        'name' => 'Paulo Comercial',
        'role' => 'commercial',
    ]);

    $createRes = $this->actingAs($user)->postJson('/api/crm/opportunities', [
        'client_name' => 'Paulo Henrique',
        'contact_name' => 'Paulo',
        'contact_phone' => '(38) 99999-1234',
        'city' => 'Montes Claros',
        'state' => 'MG',
        'consumption_kwh' => 1000,
        'lead_source' => 'Indicação',
    ]);

    $createRes->assertCreated()
        ->assertJsonCount(0, 'opportunity.proposals')
        ->assertJsonPath('opportunity.module_count', null)
        ->assertJsonPath('opportunity.inverter_count', null);

    $opportunityId = $createRes->json('opportunity.id');

    $updateRes = $this->actingAs($user)->putJson("/api/crm/opportunities/{$opportunityId}", [
        'module_count' => 16,
        'inverter_count' => 1,
        'module_power_w' => 500,
    ]);

    $updateRes->assertSuccessful()
        ->assertJsonPath('opportunity.module_count', 16)
        ->assertJsonPath('opportunity.inverter_count', 1)
        ->assertJsonPath('opportunity.module_power_w', 500);

    $latestHistory = $updateRes->json('opportunity.activities.0.description');
    expect($latestHistory)
        ->toContain('Quantidade de placas definida para 16 un.')
        ->toContain('Quantidade de inversores definida para 1 un.');
});

test('crm creates, updates, approves, prints and deletes real proposals with dynamic chart payload', function () {
    $user = User::factory()->create([
        'name' => 'Marina Vendas',
        'role' => 'commercial',
    ]);

    $opportunity = Opportunity::create([
        'code' => 'CRM-2026-500',
        'title' => 'Paulo — 8 kWp',
        'client_name' => 'Paulo',
        'city' => 'Montes Claros',
        'state' => 'MG',
        'consumption_kwh' => 1000,
        'estimated_kwp' => 8.0,
        'estimated_value' => 32000,
        'module_count' => 16,
        'inverter_count' => 1,
        'stage' => 'Prospecção',
        'lead_source' => 'Indicação',
        'sales_rep_id' => $user->id,
    ]);

    // 1. Create proposal A
    $storeRes = $this->actingAs($user)->postJson("/api/crm/opportunities/{$opportunity->id}/proposals", [
        'option_name' => 'Opção A — 8,00 kWp',
        'client_name' => 'Paulo',
        'city' => 'Montes Claros',
        'state' => 'MG',
        'proposal_date' => '25/11/2026',
        'validity_days' => 5,
        'consumption_kwh' => 1000,
        'system_kwp' => 8.0,
        'estimated_monthly_generation_kwh' => 1000,
        'area_m2' => 44.8,
        'module_brand' => 'Canadian Solar 500W',
        'module_power_w' => 500,
        'module_count' => 16,
        'inverter_brand' => 'Growatt 8kW',
        'inverter_count' => 1,
        'string_box_count' => 1,
        'transformer_count' => 0,
        'total_amount' => 32000,
        'tariff_kwh' => 1.01,
        'annual_adjustment_pct' => 8,
    ]);

    $storeRes->assertCreated()
        ->assertJsonPath('proposal.option_name', 'Opção A — 8,00 kWp')
        ->assertJsonPath('proposal.module_count', 16)
        ->assertJsonPath('proposal.inverter_count', 1)
        ->assertJsonPath('proposal.payback_months', 32)
        ->assertJsonCount(1, 'opportunity.proposals');

    $proposalId = $storeRes->json('proposal.id');
    $printUrl = $storeRes->json('proposal.print_url');

    // 2. Edit proposal A (change plates & inverters manually)
    $editRes = $this->actingAs($user)->putJson("/api/crm/opportunities/{$opportunity->id}/proposals/{$proposalId}", [
        'option_name' => 'Opção A — 11,00 kWp',
        'client_name' => 'Paulo',
        'city' => 'Montes Claros',
        'state' => 'MG',
        'proposal_date' => '26/11/2026',
        'validity_days' => 7,
        'consumption_kwh' => 1350,
        'system_kwp' => 11.0,
        'estimated_monthly_generation_kwh' => 1380,
        'area_m2' => 56.0,
        'module_brand' => 'Trina Solar 550W',
        'module_power_w' => 550,
        'module_count' => 20,
        'inverter_brand' => 'Solis 10kW',
        'inverter_count' => 2,
        'string_box_count' => 2,
        'total_amount' => 41500,
        'tariff_kwh' => 1.05,
        'annual_adjustment_pct' => 8,
    ]);

    $editRes->assertSuccessful()
        ->assertJsonPath('proposal.module_count', 20)
        ->assertJsonPath('proposal.inverter_count', 2)
        ->assertJsonPath('proposal.system_kwp', 11);

    // 3. Approve proposal -> syncs opportunity main figures
    $approveRes = $this->actingAs($user)->patchJson("/api/crm/opportunities/{$opportunity->id}/proposals/{$proposalId}/approve");
    $approveRes->assertSuccessful()
        ->assertJsonPath('proposal.status', 'Aprovada')
        ->assertJsonPath('opportunity.module_count', 20)
        ->assertJsonPath('opportunity.inverter_count', 2)
        ->assertJsonPath('opportunity.estimated_kwp', 11)
        ->assertJsonPath('opportunity.estimated_value', 41500);

    // 4. Print A4 HTML route renders all 7 pages with dynamic JS payload and charts
    $printRes = $this->actingAs($user)->get($printUrl);
    $printRes->assertSuccessful()
        ->assertSee('chart-geracao-mensal', false)
        ->assertSee('chart-payback', false)
        ->assertSee('window.PROPOSTA_DATA =', false)
        ->assertSee('"qtdModulos":20', false)
        ->assertSee('"qtdInversores":2', false)
        ->assertSee('"valorInvestimento":41500', false)
        ->assertSee('"geracaoMediaKwhMes":1380', false)
        ->assertSee('Montes Claros - MG', false);

    // 5. CRM Inertia page hydrates real proposals (no fictitious proposals)
    $this->actingAs($user)
        ->get('/crm')
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Crm/Index')
            ->has('initialOpportunities', 1)
            ->has('initialOpportunities.0.proposals', 1)
            ->where('initialOpportunities.0.proposals.0.module_count', 20)
            ->where('initialOpportunities.0.proposals.0.inverter_count', 2)
        );

    // 6. Delete proposal removes it and records history
    $deleteRes = $this->actingAs($user)->deleteJson("/api/crm/opportunities/{$opportunity->id}/proposals/{$proposalId}");
    $deleteRes->assertSuccessful()
        ->assertJsonCount(0, 'opportunity.proposals');

    expect(CommercialProposal::where('opportunity_id', $opportunity->id)->count())->toBe(0);
});
