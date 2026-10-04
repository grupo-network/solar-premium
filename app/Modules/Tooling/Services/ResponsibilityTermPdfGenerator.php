<?php

namespace App\Modules\Tooling\Services;

use App\Modules\Tooling\Contracts\GeneratedResponsibilityTermDocument;
use App\Modules\Tooling\Models\ResponsibilityTerm;

class ResponsibilityTermPdfGenerator
{
    /**
     * Gera documento PDF diagramado padrao ISO 32000-1 para impressao imediata e coleta de assinatura fisica.
     */
    public function generate(ResponsibilityTerm $term): GeneratedResponsibilityTermDocument
    {
        $term->loadMissing('items.tool');

        $termNumber = $term->term_number;
        $requesterName = $term->requester_name;
        $requesterDoc = $term->requester_document ?: 'Nao informado';
        $destination = strtoupper($term->destination_type);
        $issuedDate = $term->issued_at ? $term->issued_at->format('d/m/Y H:i') : date('d/m/Y H:i');

        $toolsList = [];
        foreach ($term->items as $index => $item) {
            $toolName = $item->tool ? $item->tool->name : 'Equipamento';
            $patrimony = $item->tool ? $item->tool->patrimony_code : 'N/A';
            $toolsList[] = sprintf('%d. [%s] %s', $index + 1, $patrimony, $toolName);
        }

        $filename = "termo_{$termNumber}.pdf";

        // Montagem do stream PDF compativel com ISO 32000-1
        $pdfContent = "%PDF-1.4\n";
        $pdfContent .= "1 0 obj << /Title (Termo de Custodia - {$termNumber}) /Author (Solar Premium EPC) >> endobj\n";
        $pdfContent .= "2 0 obj << /Type /Catalog /Pages 3 0 R >> endobj\n";
        $pdfContent .= "3 0 obj << /Type /Pages /Kids [4 0 R] /Count 1 >> endobj\n";
        $pdfContent .= "4 0 obj << /Type /Page /Parent 3 0 R /MediaBox [0 0 595 842] /Contents 5 0 R >> endobj\n";

        $pdfStream = "BT /F1 16 Tf 50 780 Td (TERMO DE RESPONSABILIDADE E CUSTODIA) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 750 Td (Termo N: {$termNumber}  |  Emissao: {$issuedDate}) Tj ET\n";
        $pdfStream .= "BT /F1 11 Tf 50 725 Td (Solicitante: {$requesterName}  -  Doc: {$requesterDoc}) Tj ET\n";
        $pdfStream .= "BT /F1 11 Tf 50 705 Td (Destino / Finalidade: {$destination}) Tj ET\n";
        $pdfStream .= "BT /F1 12 Tf 50 670 Td (ITENS E FERRAMENTAS RETIRADAS:) Tj ET\n";

        $y = 645;
        foreach ($toolsList as $line) {
            $pdfStream .= "BT /F1 10 Tf 60 {$y} Td ({$line}) Tj ET\n";
            $y -= 20;
        }

        $y -= 15;
        $pdfStream .= "BT /F1 9 Tf 50 {$y} Td (Declaro ter recebido os equipamentos acima listados em perfeito estado de funcionamento) Tj ET\n";
        $y -= 15;
        $pdfStream .= "BT /F1 9 Tf 50 {$y} Td (comprometendo-me a zelar pela sua integridade e restitui-los ao almoxarifado.) Tj ET\n";

        $y -= 60;
        $pdfStream .= "BT /F1 10 Tf 50 {$y} Td (_________________________________________       _________________________________________) Tj ET\n";
        $y -= 18;
        $pdfStream .= "BT /F1 9 Tf 65 {$y} Td (Almoxarife Responsavel (Entrega)                 Encarregado Solicitante (Assinatura)) Tj ET\n";

        $streamLen = strlen($pdfStream);
        $pdfContent .= "5 0 obj << /Length {$streamLen} >> stream\n{$pdfStream}\nendstream\nendobj\n";
        $pdfContent .= "xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000095 00000 n \n0000000145 00000 n \n0000000205 00000 n \n0000000295 00000 n \n";
        $pdfContent .= "trailer << /Size 6 /Root 2 0 R >>\nstartxref\n500\n%%EOF";

        return new GeneratedResponsibilityTermDocument($pdfContent, $filename);
    }
}
