import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ClipboardEvent,
    type KeyboardEvent,
} from 'react';
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    List,
    ListOrdered,
    IndentIncrease,
    IndentDecrease,
    Quote,
    Link2,
    RemoveFormatting,
    Check,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    RICH_TEXT_PROSE_CLASSES,
    isRichTextEmpty,
    plainTextToHtml,
    sanitizeRichTextHtml,
} from '@/lib/rich-text';

export interface RichTextEditorProps {
    id?: string;
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    autoFocus?: boolean;
    compact?: boolean;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    className?: string;
    editorClassName?: string;
    onSubmitShortcut?: () => void;
    onCancelShortcut?: () => void;
}

interface ActiveFormats {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strikeThrough: boolean;
    unorderedList: boolean;
    orderedList: boolean;
    blockquote: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    unorderedList: false,
    orderedList: false,
    blockquote: false,
};

function findClosestElement(node: Node | null, root: HTMLElement, selector: string): HTMLElement | null {
    let current: Node | null = node;
    while (current && current !== root) {
        if (current.nodeType === Node.ELEMENT_NODE) {
            const el = current as HTMLElement;
            if (el.matches(selector)) {
                return el;
            }
        }
        current = current.parentNode;
    }
    return null;
}

function getBlockContainer(node: Node | null, root: HTMLElement): HTMLElement | null {
    return findClosestElement(node, root, 'p, div, li, blockquote, h3, h4');
}

/**
 * Editor de texto rico HTML estilo caixa de e-mail.
 * Suporta formatação básica, quebra automática de linha, listas numeradas/com marcadores,
 * auto-conversão de "1. " / "- " / "> " ao digitar, Tab/Shift+Tab em listas e colagem limpa.
 */
export function RichTextEditor({
    id,
    value,
    onChange,
    placeholder = 'Digite suas anotações...',
    autoFocus = false,
    compact = false,
    ariaLabel = 'Editor de texto rico',
    ariaDescribedBy,
    className,
    editorClassName,
    onSubmitShortcut,
    onCancelShortcut,
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement | null>(null);
    const lastEmittedRef = useRef<string | null>(null);
    const savedRangeRef = useRef<Range | null>(null);
    const linkInputRef = useRef<HTMLInputElement | null>(null);

    const [activeFormats, setActiveFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);
    const [isEmpty, setIsEmpty] = useState<boolean>(() => isRichTextEmpty(value));
    const [isLinkBarOpen, setIsLinkBarOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');

    const refreshFormatState = useCallback(() => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || !editor.contains(selection.anchorNode)) {
            return;
        }

        try {
            const insideBlockquote = Boolean(
                findClosestElement(selection.anchorNode, editor, 'blockquote'),
            );
            setActiveFormats({
                bold: document.queryCommandState('bold'),
                italic: document.queryCommandState('italic'),
                underline: document.queryCommandState('underline'),
                strikeThrough: document.queryCommandState('strikeThrough'),
                unorderedList: document.queryCommandState('insertUnorderedList'),
                orderedList: document.queryCommandState('insertOrderedList'),
                blockquote: insideBlockquote,
            });
        } catch {
            // Ignora ambientes sem suporte a queryCommandState
        }
    }, []);

    const emitChange = useCallback(() => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        const rawHtml = editor.innerHTML;
        const sanitized = sanitizeRichTextHtml(rawHtml);
        const empty = sanitized === '';

        setIsEmpty(empty);
        lastEmittedRef.current = sanitized;
        onChange(sanitized);
    }, [onChange]);

    // Sincroniza valor externo no DOM apenas quando não veio da própria digitação
    useEffect(() => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        const normalized = sanitizeRichTextHtml(value);
        if (lastEmittedRef.current === normalized) {
            return;
        }

        editor.innerHTML = normalized;
        lastEmittedRef.current = normalized;
        setIsEmpty(normalized === '');
    }, [value]);

    // Auto-focus opcional posicionando o cursor ao final do texto
    useEffect(() => {
        if (!autoFocus) {
            return;
        }

        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        editor.focus();
        try {
            document.execCommand('defaultParagraphSeparator', false, 'p');
        } catch {
            // noop
        }

        const selection = window.getSelection();
        if (selection) {
            const range = document.createRange();
            range.selectNodeContents(editor);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
        }
        refreshFormatState();
    }, [autoFocus, refreshFormatState]);

    useEffect(() => {
        const handleSelectionChange = () => refreshFormatState();
        document.addEventListener('selectionchange', handleSelectionChange);
        return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, [refreshFormatState]);

    const execCommand = (command: string, commandValue?: string) => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        editor.focus();
        try {
            document.execCommand('defaultParagraphSeparator', false, 'p');
            document.execCommand(command, false, commandValue);
        } catch {
            // noop
        }
        emitChange();
        refreshFormatState();
    };

    const toggleBlockquote = () => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        editor.focus();
        const selection = window.getSelection();
        const existingQuote = selection
            ? findClosestElement(selection.anchorNode, editor, 'blockquote')
            : null;

        try {
            document.execCommand('formatBlock', false, existingQuote ? 'p' : 'blockquote');
        } catch {
            // noop
        }
        emitChange();
        refreshFormatState();
    };

    const handleOpenLinkBar = () => {
        const editor = editorRef.current;
        const selection = window.getSelection();
        if (editor && selection && selection.rangeCount > 0 && editor.contains(selection.anchorNode)) {
            savedRangeRef.current = selection.getRangeAt(0).cloneRange();
            const existingLink = findClosestElement(selection.anchorNode, editor, 'a') as HTMLAnchorElement | null;
            setLinkUrl(existingLink?.getAttribute('href') ?? 'https://');
        } else {
            savedRangeRef.current = null;
            setLinkUrl('https://');
        }

        setIsLinkBarOpen(true);
        setTimeout(() => linkInputRef.current?.focus(), 0);
    };

    const handleApplyLink = () => {
        const editor = editorRef.current;
        const trimmedUrl = linkUrl.trim();
        setIsLinkBarOpen(false);

        if (!editor || !trimmedUrl || trimmedUrl === 'https://') {
            editor?.focus();
            return;
        }

        const safeUrl = /^(https?:\/\/|mailto:)/i.test(trimmedUrl)
            ? trimmedUrl
            : `https://${trimmedUrl}`;

        editor.focus();
        const selection = window.getSelection();
        if (selection && savedRangeRef.current) {
            selection.removeAllRanges();
            selection.addRange(savedRangeRef.current);
        }

        if (selection && selection.isCollapsed) {
            const anchor = document.createElement('a');
            anchor.href = safeUrl;
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
            anchor.textContent = safeUrl;

            const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
            if (range) {
                range.insertNode(anchor);
                range.setStartAfter(anchor);
                range.collapse(true);
                selection.removeAllRanges();
                selection.addRange(range);
            }
        } else {
            try {
                document.execCommand('createLink', false, safeUrl);
            } catch {
                // noop
            }
        }

        // Garante target e rel em todos os links do editor
        editor.querySelectorAll('a').forEach((anchor) => {
            anchor.setAttribute('target', '_blank');
            anchor.setAttribute('rel', 'noopener noreferrer');
        });

        savedRangeRef.current = null;
        emitChange();
        refreshFormatState();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmitShortcut?.();
            return;
        }

        if (e.key === 'Escape') {
            if (isLinkBarOpen) {
                e.preventDefault();
                setIsLinkBarOpen(false);
                editor.focus();
                return;
            }
            if (onCancelShortcut) {
                e.preventDefault();
                onCancelShortcut();
            }
            return;
        }

        // Tab / Shift+Tab dentro de listas cria sub-itens ou reduz recuo
        if (e.key === 'Tab') {
            const selection = window.getSelection();
            const listItem = selection ? findClosestElement(selection.anchorNode, editor, 'li') : null;
            if (listItem) {
                e.preventDefault();
                execCommand(e.shiftKey ? 'outdent' : 'indent');
                return;
            }
        }

        // Auto-conversão estilo e-mail/Notion ao teclar Espaço:
        // "1. " / "1) " -> lista numerada; "- " / "* " -> lista com marcadores; "> " -> citação
        if (e.key === ' ') {
            const selection = window.getSelection();
            if (!selection || !selection.isCollapsed || selection.rangeCount === 0) {
                return;
            }

            const range = selection.getRangeAt(0);
            const anchorNode = selection.anchorNode;
            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                return;
            }

            // Só auto-converte se ainda não estiver dentro de um item de lista
            if (findClosestElement(anchorNode, editor, 'li')) {
                return;
            }

            const block = getBlockContainer(anchorNode, editor) ?? editor;
            const beforeRange = document.createRange();
            beforeRange.selectNodeContents(block);
            beforeRange.setEnd(anchorNode, range.startOffset);
            const textBeforeCaret = beforeRange.toString().replace(/\u00A0/g, ' ');

            let shortcutCommand: 'ordered' | 'unordered' | 'quote' | null = null;
            if (/^1[.)]$/.test(textBeforeCaret)) {
                shortcutCommand = 'ordered';
            } else if (/^[-*]$/.test(textBeforeCaret)) {
                shortcutCommand = 'unordered';
            } else if (textBeforeCaret === '>') {
                shortcutCommand = 'quote';
            }

            if (shortcutCommand) {
                e.preventDefault();
                beforeRange.deleteContents();
                selection.removeAllRanges();
                selection.addRange(beforeRange);

                if (shortcutCommand === 'ordered') {
                    execCommand('insertOrderedList');
                } else if (shortcutCommand === 'unordered') {
                    execCommand('insertUnorderedList');
                } else {
                    toggleBlockquote();
                }
            }
        }
    };

    const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();

        const htmlData = e.clipboardData.getData('text/html');
        const textData = e.clipboardData.getData('text/plain');

        const cleanedHtml = htmlData
            ? sanitizeRichTextHtml(htmlData)
            : plainTextToHtml(textData);

        if (!cleanedHtml) {
            return;
        }

        try {
            document.execCommand('insertHTML', false, cleanedHtml);
        } catch {
            document.execCommand('insertText', false, textData);
        }

        emitChange();
        refreshFormatState();
    };

    const toolbarButtonClass = (active = false) =>
        cn(
            'inline-flex items-center justify-center rounded-md border transition-colors cursor-pointer shrink-0',
            compact ? 'size-6.5' : 'size-7',
            active
                ? 'bg-primary/15 text-primary border-primary/40 shadow-xs'
                : 'border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high',
        );

    return (
        <div
            className={cn(
                'rounded-xl border border-border-subtle bg-surface-container-lowest focus-within:border-primary/70 focus-within:ring-1 focus-within:ring-primary/20 transition-all overflow-hidden',
                className,
            )}
        >
            {/* Barra de Formatação estilo Caixa de E-mail */}
            <div
                role="toolbar"
                aria-label="Formatação de texto"
                className={cn(
                    'flex flex-wrap items-center gap-0.5 bg-surface-container-low border-b border-border-subtle',
                    compact ? 'px-2 py-1' : 'px-2.5 py-1.5',
                )}
            >
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('bold')}
                    className={toolbarButtonClass(activeFormats.bold)}
                    title="Negrito (Ctrl+B)"
                    aria-label="Negrito"
                    aria-pressed={activeFormats.bold}
                >
                    <Bold className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('italic')}
                    className={toolbarButtonClass(activeFormats.italic)}
                    title="Itálico (Ctrl+I)"
                    aria-label="Itálico"
                    aria-pressed={activeFormats.italic}
                >
                    <Italic className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('underline')}
                    className={toolbarButtonClass(activeFormats.underline)}
                    title="Sublinhado (Ctrl+U)"
                    aria-label="Sublinhado"
                    aria-pressed={activeFormats.underline}
                >
                    <Underline className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('strikeThrough')}
                    className={toolbarButtonClass(activeFormats.strikeThrough)}
                    title="Tachado"
                    aria-label="Tachado"
                    aria-pressed={activeFormats.strikeThrough}
                >
                    <Strikethrough className="size-3.5" />
                </button>

                <span className="w-px h-4 bg-border-subtle mx-1" aria-hidden="true" />

                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('insertUnorderedList')}
                    className={toolbarButtonClass(activeFormats.unorderedList)}
                    title="Lista com marcadores (ou digite '- ')"
                    aria-label="Lista com marcadores"
                    aria-pressed={activeFormats.unorderedList}
                >
                    <List className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('insertOrderedList')}
                    className={toolbarButtonClass(activeFormats.orderedList)}
                    title="Lista numerada (ou digite '1. ')"
                    aria-label="Lista numerada"
                    aria-pressed={activeFormats.orderedList}
                >
                    <ListOrdered className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('indent')}
                    className={toolbarButtonClass(false)}
                    title="Aumentar recuo (Tab em listas)"
                    aria-label="Aumentar recuo"
                >
                    <IndentIncrease className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('outdent')}
                    className={toolbarButtonClass(false)}
                    title="Diminuir recuo (Shift+Tab em listas)"
                    aria-label="Diminuir recuo"
                >
                    <IndentDecrease className="size-3.5" />
                </button>

                <span className="w-px h-4 bg-border-subtle mx-1" aria-hidden="true" />

                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={toggleBlockquote}
                    className={toolbarButtonClass(activeFormats.blockquote)}
                    title="Citação / Destaque (ou digite '> ')"
                    aria-label="Citação"
                    aria-pressed={activeFormats.blockquote}
                >
                    <Quote className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleOpenLinkBar}
                    className={toolbarButtonClass(isLinkBarOpen)}
                    title="Inserir link"
                    aria-label="Inserir link"
                >
                    <Link2 className="size-3.5" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand('removeFormat')}
                    className={toolbarButtonClass(false)}
                    title="Limpar formatação"
                    aria-label="Limpar formatação"
                >
                    <RemoveFormatting className="size-3.5" />
                </button>
            </div>

            {/* Mini barra inline para inserir URL sem usar window.prompt */}
            {isLinkBarOpen && (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-surface-container border-b border-border-subtle animate-in fade-in">
                    <Link2 className="size-3.5 text-primary shrink-0" />
                    <input
                        ref={linkInputRef}
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyLink();
                            } else if (e.key === 'Escape') {
                                e.preventDefault();
                                setIsLinkBarOpen(false);
                                editorRef.current?.focus();
                            }
                        }}
                        placeholder="https://exemplo.com.br"
                        className="flex-1 min-w-0 bg-surface-container-lowest border border-border-subtle rounded-md px-2 py-1 text-xs text-on-surface outline-none focus:border-primary"
                        aria-label="URL do link"
                    />
                    <button
                        type="button"
                        onClick={handleApplyLink}
                        className="p-1 rounded text-tertiary hover:bg-tertiary/10 cursor-pointer"
                        title="Aplicar link"
                        aria-label="Aplicar link"
                    >
                        <Check className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setIsLinkBarOpen(false);
                            editorRef.current?.focus();
                        }}
                        className="p-1 rounded text-destructive hover:bg-destructive/10 cursor-pointer"
                        title="Cancelar"
                        aria-label="Cancelar inserção de link"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Área Editável HTML com Placeholder e Quebra Automática */}
            <div className="relative">
                {isEmpty && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none select-none absolute top-0 left-0 text-on-surface-variant/55',
                            compact ? 'px-3 py-2.5 text-xs' : 'px-3.5 py-3 text-xs sm:text-sm',
                        )}
                    >
                        {placeholder}
                    </span>
                )}
                <div
                    ref={editorRef}
                    id={id}
                    role="textbox"
                    aria-multiline="true"
                    aria-label={ariaLabel}
                    aria-describedby={ariaDescribedBy}
                    contentEditable
                    suppressContentEditableWarning
                    onFocus={() => {
                        try {
                            document.execCommand('defaultParagraphSeparator', false, 'p');
                        } catch {
                            // noop
                        }
                        refreshFormatState();
                    }}
                    onInput={() => {
                        emitChange();
                        refreshFormatState();
                    }}
                    onKeyDown={handleKeyDown}
                    onKeyUp={refreshFormatState}
                    onMouseUp={refreshFormatState}
                    onPaste={handlePaste}
                    className={cn(
                        RICH_TEXT_PROSE_CLASSES,
                        'outline-none w-full overflow-y-auto',
                        compact
                            ? 'min-h-[96px] max-h-[220px] px-3 py-2.5 text-xs'
                            : 'min-h-[140px] max-h-[340px] px-3.5 py-3',
                        editorClassName,
                    )}
                />
            </div>
        </div>
    );
}

export default RichTextEditor;
