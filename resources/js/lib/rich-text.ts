const ALLOWED_TAGS = new Set([
    'p',
    'br',
    'div',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'strike',
    'del',
    'ul',
    'ol',
    'li',
    'blockquote',
    'h3',
    'h4',
    'a',
    'span',
]);

const FORBIDDEN_WITH_CONTENT = new Set([
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'svg',
    'form',
    'input',
    'button',
    'textarea',
]);

const HTML_TAG_PATTERN = /<\/?(?:p|br|div|strong|b|em|i|u|s|strike|del|ul|ol|li|blockquote|h3|h4|a|span)\b[^>]*>/i;

export const RICH_TEXT_PROSE_CLASSES = [
    'text-xs sm:text-sm text-on-surface/90 leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]',
    '[&_p]:my-1.5 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0',
    '[&_div]:my-0.5',
    '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ul_ul]:list-[circle]',
    '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_ol_ol]:list-[lower-alpha]',
    '[&_li]:my-0.5 [&_li]:pl-0.5',
    '[&_strong]:font-semibold [&_strong]:text-on-surface',
    '[&_b]:font-semibold [&_b]:text-on-surface',
    '[&_em]:italic [&_i]:italic',
    '[&_u]:underline [&_u]:underline-offset-2',
    '[&_s]:line-through [&_strike]:line-through [&_del]:line-through',
    '[&_blockquote]:border-l-2 [&_blockquote]:border-primary/60 [&_blockquote]:pl-3 [&_blockquote]:my-1.5 [&_blockquote]:italic [&_blockquote]:text-on-surface-variant',
    '[&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-on-surface [&_h3]:my-1.5',
    '[&_h4]:text-xs [&_h4]:font-semibold [&_h4]:text-on-surface [&_h4]:my-1',
    '[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:opacity-85',
].join(' ');

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Converte texto puro (legado ou colado) em parágrafos HTML seguros preservando quebras de linha.
 */
export function plainTextToHtml(text: string): string {
    const trimmed = text.replace(/\r\n/g, '\n').trim();

    if (!trimmed) {
        return '';
    }

    return trimmed
        .split(/\n{2,}/)
        .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
        .join('');
}

/**
 * Normaliza e sanitiza HTML para o editor de notas (allowlist estrita contra XSS e estilos externos).
 */
export function sanitizeRichTextHtml(input: string | null | undefined): string {
    if (!input) {
        return '';
    }

    const trimmed = input.trim();

    if (!trimmed) {
        return '';
    }

    // Compatibilidade com anotações antigas salvas em texto simples
    if (!HTML_TAG_PATTERN.test(trimmed)) {
        return plainTextToHtml(trimmed);
    }

    if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
        return trimmed;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${trimmed}</div>`, 'text/html');
    const container = doc.body.firstElementChild;

    if (!container) {
        return '';
    }

    const sanitizeNode = (node: Node) => {
        const children = Array.from(node.childNodes);

        for (const child of children) {
            if (child.nodeType === Node.COMMENT_NODE) {
                node.removeChild(child);
                continue;
            }

            if (child.nodeType !== Node.ELEMENT_NODE) {
                continue;
            }

            const el = child as HTMLElement;
            const tag = el.tagName.toLowerCase();

            if (FORBIDDEN_WITH_CONTENT.has(tag)) {
                node.removeChild(el);
                continue;
            }

            sanitizeNode(el);

            if (!ALLOWED_TAGS.has(tag)) {
                while (el.firstChild) {
                    node.insertBefore(el.firstChild, el);
                }

                node.removeChild(el);
                continue;
            }

            for (const attr of Array.from(el.attributes)) {
                const name = attr.name.toLowerCase();

                if (tag === 'a' && name === 'href') {
                    const href = attr.value.trim();

                    if (!/^(https?:\/\/|mailto:)/i.test(href)) {
                        el.removeAttribute(attr.name);
                    }
                } else {
                    el.removeAttribute(attr.name);
                }
            }

            if (tag === 'a' && el.hasAttribute('href')) {
                el.setAttribute('target', '_blank');
                el.setAttribute('rel', 'noopener noreferrer');
            }
        }
    };

    sanitizeNode(container);

    const textContent = (container.textContent ?? '').replace(/\u00A0/g, '').trim();

    if (!textContent) {
        return '';
    }

    return container.innerHTML.trim();
}

export function isRichTextEmpty(html: string | null | undefined): boolean {
    if (!html) {
        return true;
    }

    return sanitizeRichTextHtml(html) === '';
}
