<?php

namespace App\Modules\Tooling\Services;

use App\Modules\Tooling\Contracts\GeneratedResponsibilityTermDocument;
use App\Modules\Tooling\Models\ResponsibilityTerm;

class ResponsibilityTermPdfGenerator
{
    /**
     * Gera documento PDF A4 corporativo (ISO 32000-1) com layout minimalista para economia de tinta em impressão.
     */
    public function generate(ResponsibilityTerm $term): GeneratedResponsibilityTermDocument
    {
        $term->loadMissing(['items.tool', 'project', 'issuer']);

        $termNumber = $term->term_number;
        $requesterName = $term->requester_name;
        $requesterDoc = $term->requester_document ?: 'Não informado';
        $issuerName = $term->issuer?->name ?? 'Almoxarifado Central';
        $issuedDate = $term->issued_at ? $term->issued_at->format('d/m/Y H:i') : date('d/m/Y H:i');
        $issuedShortDate = $term->issued_at ? $term->issued_at->format('d.m.Y') : date('d.m.Y');
        $expectedReturn = $term->expected_return_at
            ? $term->expected_return_at->format('d/m/Y')
            : 'A definir no retorno';

        $statusLabel = match ($term->status) {
            'active' => 'ATIVO (EM CAMPO)',
            'partial' => 'DEVOLUÇÃO PARCIAL',
            'returned' => 'DEVOLVIDO',
            default => strtoupper((string) $term->status),
        };

        $destinationTypeLabel = match ($term->destination_type) {
            'project' => 'Usina / Obra Ativa',
            'internal' => 'Galpão Interno',
            default => 'Outro Fim Operacional',
        };

        $destinationDetail = match ($term->destination_type) {
            'project' => $term->project
                ? "[{$term->project->code}] {$term->project->client_name}"
                : 'Projeto vinculado no sistema',
            'internal' => 'Uso interno nas instalações',
            default => $term->destination_notes ?: 'Uso operacional autorizado',
        };

        $notesText = $term->notes ?: ($term->destination_notes ?: 'Sem observações adicionais.');

        $inkDark = [0.09, 0.09, 0.10];
        $inkBody = [0.30, 0.30, 0.32];
        $inkMuted = [0.48, 0.48, 0.50];
        $ruleDark = [0.15, 0.15, 0.16];
        $ruleLight = [0.87, 0.87, 0.88];
        $tintPanel = [0.965, 0.965, 0.968];

        $stream = '';

        // 1. Cabeçalho limpo em fundo branco (monograma minimalista à esquerda + título à direita)
        $stream .= $this->filledRect(44, 764, 28, 28, $inkDark);
        $stream .= $this->text(50.5, 774, 'SP', 'F2', 11, [1.0, 1.0, 1.0]);
        $stream .= $this->text(82, 780, 'SOLAR PREMIUM EPC', 'F2', 11, $inkDark);
        $stream .= $this->text(82, 767, 'GESTÃO PATRIMONIAL & FERRAMENTARIA', 'F1', 7, $inkMuted);

        $stream .= $this->text(308, 779, 'TERMO DE RESPONSABILIDADE E CUSTODIA', 'F2', 10.5, $inkDark);
        $stream .= $this->text(422, 766, "DATA: {$issuedShortDate}  •  {$termNumber}", 'F1', 8, $inkMuted);

        // 2. Bloco único em cinza ultra-suave (economia de tinta) com 2 colunas: Solicitante e Destino
        $stream .= $this->filledRect(44, 650, 507, 94, $tintPanel);

        // Coluna esquerda: Solicitante
        $stream .= $this->text(62, 722, 'RESPONSÁVEL PELA RETIRADA', 'F2', 7.5, $inkDark);
        $stream .= $this->text(62, 704, $this->truncate($requesterName, 36), 'F2', 9.5, $inkDark);
        $stream .= $this->text(62, 688, 'CPF / Matrícula: '.$this->truncate($requesterDoc, 26), 'F1', 8.5, $inkBody);
        $stream .= $this->text(62, 674, 'Emitido por: '.$this->truncate($issuerName, 30), 'F1', 8.5, $inkBody);
        $stream .= $this->text(62, 660, 'Status: '.$statusLabel, 'F1', 8, $inkMuted);

        // Coluna direita: Destino
        $stream .= $this->text(322, 722, 'DESTINO E FINALIDADE', 'F2', 7.5, $inkDark);
        $stream .= $this->text(322, 704, $this->truncate($destinationTypeLabel, 34), 'F2', 9.5, $inkDark);
        $stream .= $this->text(322, 688, $this->truncate($destinationDetail, 38), 'F1', 8.5, $inkBody);
        $stream .= $this->text(322, 674, 'Devolução prevista: '.$expectedReturn, 'F1', 8.5, $inkBody);
        $stream .= $this->text(322, 660, 'Obs.: '.$this->truncate($notesText, 36), 'F1', 8, $inkMuted);

        // 3. Linha de metadados logo acima da tabela
        $stream .= $this->text(44, 622, "EMISSÃO: {$issuedDate}", 'F1', 8, $inkMuted);
        $stream .= $this->text(448, 622, "TERMO N°: {$termNumber}", 'F2', 8.5, $inkDark);

        // 4. Tabela minimalista sem preenchimento escuro (apenas fios horizontais finos)
        $tableTop = 610;
        $headerHeight = 22;
        $rowHeight = 25;

        $stream .= $this->line(44, $tableTop, 551, $tableTop, $ruleDark, 0.9);
        $headerY = $tableTop - 14;
        $stream .= $this->text(48, $headerY, 'NO', 'F2', 7.5, $inkDark);
        $stream .= $this->text(76, $headerY, 'PATRIMÔNIO', 'F2', 7.5, $inkDark);
        $stream .= $this->text(154, $headerY, 'DESCRIÇÃO DO EQUIPAMENTO', 'F2', 7.5, $inkDark);
        $stream .= $this->text(354, $headerY, 'CATEGORIA', 'F2', 7.5, $inkDark);
        $stream .= $this->text(452, $headerY, 'N. SÉRIE', 'F2', 7.5, $inkDark);
        $stream .= $this->text(520, $headerY, 'CONF.', 'F2', 7.5, $inkDark);
        $stream .= $this->line(44, $tableTop - $headerHeight, 551, $tableTop - $headerHeight, $ruleDark, 0.9);

        $currentY = $tableTop - $headerHeight;
        $maxVisibleRows = 11;
        $itemCount = $term->items->count();
        $items = $term->items->take($maxVisibleRows);

        foreach ($items as $index => $item) {
            $rowBottom = $currentY - $rowHeight;
            $textY = $rowBottom + 9;

            $toolName = $item->tool ? $item->tool->name : 'Equipamento';
            $patrimony = $item->tool ? $item->tool->patrimony_code : 'N/A';
            $category = $item->tool ? $item->tool->category : 'Geral';
            $serial = ($item->tool && $item->tool->serial_number) ? $item->tool->serial_number : '-';

            $stream .= $this->text(48, $textY, sprintf('%02d.', $index + 1), 'F1', 8.5, $inkMuted);
            $stream .= $this->text(76, $textY, $this->truncate($patrimony, 12), 'F3', 8.5, $inkDark);
            $stream .= $this->text(154, $textY, $this->truncate($toolName, 36), 'F2', 8.5, $inkDark);
            $stream .= $this->text(354, $textY, $this->truncate($category, 18), 'F1', 8, $inkBody);
            $stream .= $this->text(452, $textY, $this->truncate($serial, 12), 'F3', 8, $inkBody);

            // Quadrado simples para conferência manual à caneta
            $stream .= $this->strokedRect(528, $rowBottom + 7.5, 8.5, 8.5, $inkMuted, 0.65);

            $lineColor = $index === $items->count() - 1 ? $ruleDark : $ruleLight;
            $lineWeight = $index === $items->count() - 1 ? 0.9 : 0.45;
            $stream .= $this->line(44, $rowBottom, 551, $rowBottom, $lineColor, $lineWeight);

            $currentY = $rowBottom;
        }

        // Resumo alinhado à direita logo abaixo da tabela
        $summaryY = $currentY - 16;
        if ($itemCount > $maxVisibleRows) {
            $extraCount = $itemCount - $maxVisibleRows;
            $stream .= $this->text(44, $summaryY, "+ {$extraCount} item(ns) adicional(is) vinculado(s) ao termo.", 'F1', 7.5, $inkMuted);
        }
        $stream .= $this->text(412, $summaryY, 'TOTAL DE ITENS:', 'F2', 8, $inkMuted);
        $stream .= $this->text(496, $summaryY, sprintf('%02d item(ns)', $itemCount), 'F2', 9, $inkDark);

        // 5. Bloco editorial inferior (3 colunas limpas em fundo branco: Conferência | Compromisso | Assinaturas)
        $infoTop = $summaryY - 28;

        // Coluna 1: Conferência de Retorno (para preenchimento manual na devolução)
        $stream .= $this->text(44, $infoTop, 'Conferência de Devolução:', 'F2', 8.5, $inkDark);
        $stream .= $this->strokedRect(44, $infoTop - 16, 8, 8, $inkMuted, 0.65);
        $stream .= $this->text(57, $infoTop - 14.5, 'Devolvido intacto', 'F1', 8, $inkBody);
        $stream .= $this->strokedRect(44, $infoTop - 30, 8, 8, $inkMuted, 0.65);
        $stream .= $this->text(57, $infoTop - 28.5, 'Com avaria / ressalva', 'F1', 8, $inkBody);
        $stream .= $this->text(44, $infoTop - 45, 'Retorno: ____/____/______', 'F1', 8, $inkBody);
        $stream .= $this->text(44, $infoTop - 59, 'Visto: ___________________', 'F1', 8, $inkBody);

        // Coluna 2: Termo de Compromisso (texto enxuto)
        $stream .= $this->text(192, $infoTop, 'Termo de Compromisso:', 'F2', 8.5, $inkDark);
        $clauses = [
            'Declaro ter recebido os itens acima em perfeito',
            'estado de uso e calibração, assumindo sua guarda',
            'e conservação exclusiva para fins autorizados.',
            'Comprometo-me a comunicar avarias ou extravios',
            'e devolver os itens no prazo previsto.',
        ];
        $clauseY = $infoTop - 15;
        foreach ($clauses as $clauseLine) {
            $stream .= $this->text(192, $clauseY, $clauseLine, 'F1', 7.5, $inkBody);
            $clauseY -= 11;
        }

        // Coluna 3: Assinatura do Solicitante e Almoxarife
        $stream .= $this->text(400, $infoTop, 'ALMOXARIFE (ENTREGA)', 'F2', 7.5, $inkMuted);
        $stream .= $this->line(400, $infoTop - 24, 551, $infoTop - 24, $inkDark, 0.65);
        $stream .= $this->text(400, $infoTop - 34, $this->truncate($issuerName, 26), 'F1', 7.5, $inkBody);

        $stream .= $this->text(400, $infoTop - 54, 'SOLICITANTE (RECEBIMENTO)', 'F2', 7.5, $inkMuted);
        $stream .= $this->line(400, $infoTop - 78, 551, $infoTop - 78, $inkDark, 0.65);
        $stream .= $this->text(400, $infoTop - 88, $this->truncate($requesterName, 26), 'F2', 7.5, $inkDark);
        $stream .= $this->text(400, $infoTop - 98, 'Doc: '.$this->truncate($requesterDoc, 22), 'F1', 7, $inkMuted);

        // 6. Rodapé minimalista
        $stream .= $this->line(44, 46, 551, 46, $ruleLight, 0.6);
        $stream .= $this->text(44, 30, 'Solar Premium EPC  •  Almoxarifado & Ferramentaria  •  Documento para conferência física', 'F1', 7.5, $inkMuted);
        $stream .= $this->text(478, 30, "Página 1 de 1  •  {$termNumber}", 'F1', 7.5, $inkMuted);

        $pdfContent = $this->assemblePdfDocument($termNumber, $stream);
        $filename = "termo_{$term->term_number}.pdf";

        return new GeneratedResponsibilityTermDocument($pdfContent, $filename);
    }

    /**
     * Monta o documento PDF final com fontes Helvetica, Helvetica-Bold e Courier-Bold e tabela xref exata.
     */
    protected function assemblePdfDocument(string $termNumber, string $stream): string
    {
        $safeTerm = $this->escapePdfText($termNumber);
        $streamLen = strlen($stream);

        $objects = [
            1 => "1 0 obj << /Title (Termo de Custodia - {$safeTerm}) /Author (Solar Premium EPC) >> endobj\n",
            2 => "2 0 obj << /Type /Catalog /Pages 3 0 R >> endobj\n",
            3 => "3 0 obj << /Type /Pages /Kids [4 0 R] /Count 1 >> endobj\n",
            4 => "4 0 obj << /Type /Page /Parent 3 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 6 0 R /F2 7 0 R /F3 8 0 R >> >> /Contents 5 0 R >> endobj\n",
            5 => "5 0 obj << /Length {$streamLen} >>\nstream\n{$stream}endstream\nendobj\n",
            6 => "6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n",
            7 => "7 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj\n",
            8 => "8 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >> endobj\n",
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0 => 0];
        foreach ($objects as $index => $obj) {
            $offsets[$index] = strlen($pdf);
            $pdf .= $obj;
        }

        $xrefOffset = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n0000000000 65535 f \n";
        foreach ($objects as $index => $_) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$index]);
        }

        $pdf .= "trailer << /Size {$count} /Root 2 0 R >>\nstartxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }

    /**
     * @param  array{0: float, 1: float, 2: float}  $rgb
     */
    protected function text(float $x, float $y, string $text, string $font, float $size, array $rgb): string
    {
        $escaped = $this->escapePdfText($text);

        return sprintf(
            "BT /%s %.2f Tf %.3f %.3f %.3f rg %.2f %.2f Td (%s) Tj ET\n",
            $font,
            $size,
            $rgb[0],
            $rgb[1],
            $rgb[2],
            $x,
            $y,
            $escaped
        );
    }

    /**
     * @param  array{0: float, 1: float, 2: float}  $fillRgb
     */
    protected function filledRect(float $x, float $y, float $w, float $h, array $fillRgb): string
    {
        return sprintf(
            "%.3f %.3f %.3f rg %.2f %.2f %.2f %.2f re f\n",
            $fillRgb[0],
            $fillRgb[1],
            $fillRgb[2],
            $x,
            $y,
            $w,
            $h
        );
    }

    /**
     * @param  array{0: float, 1: float, 2: float}  $strokeRgb
     */
    protected function strokedRect(float $x, float $y, float $w, float $h, array $strokeRgb, float $lineWidth = 0.75): string
    {
        return sprintf(
            "%.2f w %.3f %.3f %.3f RG %.2f %.2f %.2f %.2f re S\n",
            $lineWidth,
            $strokeRgb[0],
            $strokeRgb[1],
            $strokeRgb[2],
            $x,
            $y,
            $w,
            $h
        );
    }

    /**
     * @param  array{0: float, 1: float, 2: float}  $strokeRgb
     */
    protected function line(float $x1, float $y1, float $x2, float $y2, array $strokeRgb, float $lineWidth = 0.75): string
    {
        return sprintf(
            "%.2f w %.3f %.3f %.3f RG %.2f %.2f m %.2f %.2f l S\n",
            $lineWidth,
            $strokeRgb[0],
            $strokeRgb[1],
            $strokeRgb[2],
            $x1,
            $y1,
            $x2,
            $y2
        );
    }

    protected function truncate(string $text, int $maxLength): string
    {
        if (mb_strlen($text, 'UTF-8') <= $maxLength) {
            return $text;
        }

        return mb_substr($text, 0, max(1, $maxLength - 3), 'UTF-8').'...';
    }

    protected function escapePdfText(string $text): string
    {
        $converted = @iconv('UTF-8', 'Windows-1252//TRANSLIT//IGNORE', $text);
        $safe = $converted !== false ? $converted : $text;

        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $safe);
    }
}
