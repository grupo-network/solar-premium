# Stack do sistema

Documente tecnologias estruturais e a evidência executável que confirma cada
uma. Preserve decisões humanas nas seções livres deste arquivo.

## Inventário detectado

<!-- specsfy:stack:start -->
| Camada | Tecnologia | Evidência |
| --- | --- | --- |
| Framework | Laravel | `composer.json` (`laravel/framework`) |
| Linguagem | PHP | `composer.json` (`php`) |
| Testes | Pest | `composer.json` (`pestphp/pest`) |
| Biblioteca | React | `package.json` (`react`) |
| Linguagem | TypeScript | `package.json` (`typescript`) |
| Runtime | Node.js | `package.json` |
| Framework | A confirmar | Nenhum manifest reconhecido |
<!-- specsfy:stack:end -->

## Decisões e observações do projeto

- **Backend:** Laravel (PHP ^8.5 / runtime 8.5.12) servido via Laravel Octane com Open Swoole para alta performance.
- **Frontend:** React com Tailwind CSS e componentes shadcn/ui.
- **Padrão de Interface:** Ações rápidas (novo RDO, nova revisão, novo lead) abrem em Painéis Laterais (Sheets/Drawers), enquanto o Dashboard do Projeto e os Funis utilizam páginas dedicadas com DataGrid e Kanbans.
- **Persistência de Dados:** PostgreSQL hospedado e gerenciado no Supabase, conectado via Transaction Pooler (porta 6543 / PgBouncer) para compatibilidade ideal com os workers persistentes do Laravel Octane, com migrations versionadas obrigatórias.
- **Armazenamento de Objetos (Storage):** Cloudflare R2 (compatível com a API S3 via Flysystem AWS S3) com taxa zero de tráfego de saída (zero egress fee), utilizado para armazenamento e entrega via CDN global de fotografias dos RDOs de campo e pranchas técnicas de engenharia em PDF/DWG.
- **Autorização:** Policies e Gates no Laravel garantindo isolamento a nível de projeto alocado para engenheiros e equipes de campo.
