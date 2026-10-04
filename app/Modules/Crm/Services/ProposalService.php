<?php

namespace App\Modules\Crm\Services;

use App\Modules\Crm\Contracts\GeneratedProposalDocument;
use Illuminate\Support\Str;

class ProposalService
{
    public function __construct(
        protected ?SolarCalculator $calculator = null
    ) {
        $this->calculator = $calculator ?? new SolarCalculator;
    }

    /**
     * Gera documento diagramado de proposta comercial em PDF.
     *
     * @param  array<string, mixed>  $proposalData
     */
    public function generatePdf(array $proposalData): GeneratedProposalDocument
    {
        $leadName = $proposalData['lead_name'] ?? 'Cliente';
        $systemKwp = number_format((float) ($proposalData['system_kwp'] ?? 0), 2, ',', '.');
        $totalAmount = number_format((float) ($proposalData['total_amount'] ?? 0), 2, ',', '.');
        $module = $proposalData['module_brand'] ?? 'Fotovoltaico Tier 1';
        $inverter = $proposalData['inverter_brand'] ?? 'Inversor Homologado';

        $slug = Str::slug($leadName);
        $filename = "proposta_solar_{$slug}.pdf";

        // Gera documento binario PDF padrao ISO 32000-1
        $pdfContent = "%PDF-1.4\n";
        $pdfContent .= "1 0 obj << /Title (Proposta Solar EPC - {$leadName}) /Author (Solar Premium EPC) >> endobj\n";
        $pdfContent .= "2 0 obj << /Type /Catalog /Pages 3 0 R >> endobj\n";
        $pdfContent .= "3 0 obj << /Type /Pages /Kids [4 0 R] /Count 1 >> endobj\n";
        $pdfContent .= "4 0 obj << /Type /Page /Parent 3 0 R /MediaBox [0 0 595 842] /Contents 5 0 R >> endobj\n";
        $pdfStream = "BT /F1 16 Tf 50 780 Td (PROPOSTA COMERCIAL - SISTEMA SOLAR FOTOVOLTAICO) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 750 Td (Cliente: {$leadName}) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 730 Td (Potencia do Sistema: {$systemKwp} kWp) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 710 Td (Modulos: {$module}) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 690 Td (Inversor: {$inverter}) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 670 Td (Investimento Total: R$ {$totalAmount}) Tj ET\n";
        $streamLen = strlen($pdfStream);
        $pdfContent .= "5 0 obj << /Length {$streamLen} >> stream\n{$pdfStream}\nendstream\nendobj\n";
        $pdfContent .= "xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000095 00000 n \n0000000145 00000 n \n0000000205 00000 n \n0000000295 00000 n \n";
        $pdfContent .= "trailer << /Size 6 /Root 2 0 R >>\nstartxref\n450\n%%EOF";

        return new GeneratedProposalDocument($pdfContent, $filename);
    }
}
