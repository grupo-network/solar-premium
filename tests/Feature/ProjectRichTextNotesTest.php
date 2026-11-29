<?php

use App\Models\User;
use App\Modules\Projects\Models\Project;

test('projects store and update sanitize rich html notes while preserving safe formatting tags and links', function () {
    $user = User::factory()->create(['role' => 'admin']);

    $maliciousHtml = '<p><strong>Atenção</strong> <script>alert(1)</script></p>'
        .'<ol><li>Verificar aterramento</li><li>Consultar <a href="https://example.com/norma" onclick="evil()">norma técnica</a></li></ol>'
        .'<p><a href="javascript:alert(2)">link inválido</a><iframe src="https://evil.test"></iframe></p>';

    $createResponse = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Solar Notas Ricas',
        'power_kwp' => 45.5,
        'status' => 'Engenharia',
        'city' => 'Ribeirão Preto',
        'state' => 'sp',
        'notes' => $maliciousHtml,
    ]);

    $createResponse->assertCreated();

    $projectId = $createResponse->json('project.id');
    $createdNotes = $createResponse->json('project.notes');

    expect($createdNotes)
        ->toContain('<strong>Atenção</strong>')
        ->toContain('<ol>')
        ->toContain('<li>Verificar aterramento</li>')
        ->toContain('href="https://example.com/norma"')
        ->toContain('target="_blank"')
        ->toContain('rel="noopener noreferrer"')
        ->not->toContain('<script')
        ->not->toContain('onclick')
        ->not->toContain('javascript:')
        ->not->toContain('<iframe');

    $updateResponse = $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'notes' => '<ul><li><em>Revisão concluída</em></li></ul><img src="x" onerror="alert(3)">',
    ]);

    $updateResponse->assertSuccessful();

    $updatedNotes = $updateResponse->json('project.notes');

    expect($updatedNotes)
        ->toContain('<ul>')
        ->toContain('<li><em>Revisão concluída</em></li>')
        ->not->toContain('<img')
        ->not->toContain('onerror');

    $clearResponse = $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'notes' => '<p><br></p>',
    ]);

    $clearResponse->assertSuccessful();
    expect($clearResponse->json('project.notes'))->toBe('');
    expect(Project::find($projectId)?->notes)->toBeNull();
});
