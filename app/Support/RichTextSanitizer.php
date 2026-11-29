<?php

namespace App\Support;

use DOMComment;
use DOMDocument;
use DOMElement;
use DOMNode;

class RichTextSanitizer
{
    /**
     * Sanitiza HTML de notas internas permitindo apenas formatação segura estilo editor de e-mail.
     */
    public static function sanitize(?string $notes): ?string
    {
        if ($notes === null) {
            return null;
        }

        $trimmed = trim($notes);
        if ($trimmed === '') {
            return null;
        }

        if (! str_contains($trimmed, '<') && ! str_contains($trimmed, '>')) {
            return $trimmed;
        }

        $allowedTags = [
            'p', 'br', 'div', 'strong', 'b', 'em', 'i', 'u',
            's', 'strike', 'del', 'ul', 'ol', 'li', 'blockquote',
            'h3', 'h4', 'a', 'span',
        ];
        $forbiddenWithContent = ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'form', 'input', 'button', 'textarea'];

        $previousUseErrors = libxml_use_internal_errors(true);
        $dom = new DOMDocument('1.0', 'UTF-8');
        $wrapped = '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"></head><body>'.$trimmed.'</body></html>';
        $dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previousUseErrors);

        $body = $dom->getElementsByTagName('body')->item(0);
        if (! $body instanceof DOMElement) {
            return trim(strip_tags($trimmed)) ?: null;
        }

        $sanitizeNode = function (DOMNode $node) use (&$sanitizeNode, $allowedTags, $forbiddenWithContent): void {
            $children = [];
            foreach ($node->childNodes as $child) {
                $children[] = $child;
            }

            foreach ($children as $child) {
                if ($child instanceof DOMComment) {
                    $node->removeChild($child);

                    continue;
                }

                if (! $child instanceof DOMElement) {
                    continue;
                }

                $tag = strtolower($child->tagName);

                if (in_array($tag, $forbiddenWithContent, true)) {
                    $node->removeChild($child);

                    continue;
                }

                $sanitizeNode($child);

                if (! in_array($tag, $allowedTags, true)) {
                    while ($child->firstChild !== null) {
                        $node->insertBefore($child->firstChild, $child);
                    }
                    $node->removeChild($child);

                    continue;
                }

                $attributesToRemove = [];
                foreach ($child->attributes as $attribute) {
                    $attrName = strtolower($attribute->nodeName);
                    if ($tag === 'a' && $attrName === 'href') {
                        $href = trim($attribute->nodeValue ?? '');
                        if (! preg_match('/^(https?:\/\/|mailto:)/i', $href)) {
                            $attributesToRemove[] = $attribute->nodeName;
                        }
                    } else {
                        $attributesToRemove[] = $attribute->nodeName;
                    }
                }

                foreach ($attributesToRemove as $attrName) {
                    $child->removeAttribute($attrName);
                }

                if ($tag === 'a' && $child->hasAttribute('href')) {
                    $child->setAttribute('target', '_blank');
                    $child->setAttribute('rel', 'noopener noreferrer');
                }
            }
        };

        $sanitizeNode($body);

        $output = '';
        foreach ($body->childNodes as $child) {
            $output .= $dom->saveHTML($child);
        }

        $plainText = trim(html_entity_decode(strip_tags($output), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $plainText = trim(str_replace("\u{00A0}", '', $plainText));

        if ($plainText === '') {
            return null;
        }

        return trim($output);
    }
}
