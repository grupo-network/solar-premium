export interface PresignResponse {
    mode: 'presigned' | 'direct';
    upload_url?: string;
    headers?: Record<string, string | string[]>;
    storage_path?: string;
    disk?: string;
}

export interface UploadAttachmentOptions {
    presignUrl: string;
    confirmUrl: string;
    directUploadUrl: string;
    file: File;
    category: string;
    csrfToken: string;
    onResponse?: (json: Record<string, unknown>) => void;
}

function normalizePresignHeaders(
    headers: Record<string, string | string[]> | undefined,
    mimeType: string
): Record<string, string> {
    const normalized: Record<string, string> = {};

    if (headers) {
        for (const [key, value] of Object.entries(headers)) {
            if (key.toLowerCase() === 'host') {
                continue;
            }
            normalized[key] = Array.isArray(value) ? value.join(', ') : String(value);
        }
    }

    if (!Object.keys(normalized).some((k) => k.toLowerCase() === 'content-type')) {
        normalized['Content-Type'] = mimeType || 'application/octet-stream';
    }

    return normalized;
}

/**
 * Envia anexos de qualquer tamanho (incluindo > 4,5 MB na Vercel):
 * 1. Solicita URL pré-assinada PUT no Cloudflare R2;
 * 2. Quando disponível, envia direto do navegador para o R2 e confirma os metadados no Laravel;
 * 3. Quando o R2 não estiver configurado no ambiente local, usa upload multipart tradicional.
 */
export async function uploadAttachmentToR2<TAttachment>({
    presignUrl,
    confirmUrl,
    directUploadUrl,
    file,
    category,
    csrfToken,
    onResponse,
}: UploadAttachmentOptions): Promise<TAttachment | null> {
    const mimeType = file.type || 'application/octet-stream';

    // 1. Tenta fluxo direto Browser -> Cloudflare R2 (sem limite de 4,5 MB da Vercel)
    try {
        const presignRes = await fetch(presignUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({
                filename: file.name,
                mime_type: mimeType,
                size_bytes: file.size,
            }),
        });

        if (presignRes.ok) {
            const presign: PresignResponse = await presignRes.json();

            if (presign.mode === 'presigned' && presign.upload_url && presign.storage_path) {
                const putRes = await fetch(presign.upload_url, {
                    method: 'PUT',
                    headers: normalizePresignHeaders(presign.headers, mimeType),
                    body: file,
                });

                if (putRes.ok) {
                    const confirmRes = await fetch(confirmUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json',
                            'X-CSRF-TOKEN': csrfToken,
                        },
                        body: JSON.stringify({
                            storage_path: presign.storage_path,
                            storage_disk: presign.disk ?? 'r2',
                            name: file.name,
                            mime_type: mimeType,
                            size_bytes: file.size,
                            category,
                        }),
                    });

                    if (confirmRes.ok) {
                        const json = await confirmRes.json();
                        onResponse?.(json);
                        return (json.attachment as TAttachment) ?? null;
                    }
                }
            }
        }
    } catch {
        // Segue para o upload multipart tradicional
    }

    // 2. Fallback: upload multipart tradicional via Laravel (ideal para desenvolvimento local)
    const formPayload = new FormData();
    formPayload.append('file', file);
    formPayload.append('category', category);

    const directRes = await fetch(directUploadUrl, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'X-CSRF-TOKEN': csrfToken,
        },
        body: formPayload,
    });

    if (directRes.ok) {
        const json = await directRes.json();
        onResponse?.(json);
        return (json.attachment as TAttachment) ?? null;
    }

    return null;
}

/**
 * Tenta enviar uma foto de RDO diretamente para o Cloudflare R2 via URL pré-assinada.
 * Retorna os metadados se enviado com sucesso, ou null para cair no fallback multipart.
 */
export async function presignAndUploadRdoPhoto(
    projectId: number,
    file: File,
    caption: string,
    csrfToken: string
): Promise<{
    storage_path: string;
    storage_disk: string;
    original_name: string;
    mime_type: string;
    size_kb: number;
    caption: string;
} | null> {
    const mimeType = file.type || 'image/jpeg';

    try {
        const presignRes = await fetch('/api/construction/rdo/photos/presign', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({
                project_id: projectId,
                filename: file.name,
                mime_type: mimeType,
                size_bytes: file.size,
            }),
        });

        if (!presignRes.ok) {
            return null;
        }

        const presign: PresignResponse = await presignRes.json();
        if (presign.mode !== 'presigned' || !presign.upload_url || !presign.storage_path) {
            return null;
        }

        const putRes = await fetch(presign.upload_url, {
            method: 'PUT',
            headers: normalizePresignHeaders(presign.headers, mimeType),
            body: file,
        });

        if (!putRes.ok) {
            return null;
        }

        return {
            storage_path: presign.storage_path,
            storage_disk: presign.disk ?? 'r2',
            original_name: file.name,
            mime_type: mimeType,
            size_kb: Math.max(1, Math.round(file.size / 1024)),
            caption,
        };
    } catch {
        return null;
    }
}
