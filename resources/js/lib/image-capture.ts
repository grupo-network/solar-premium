const DEFAULT_MAX_DIMENSION = 1200;
const DEFAULT_QUALITY = 0.85;
const COMPRESSION_THRESHOLD_BYTES = 900 * 1024;

/**
 * Detecta dispositivos móveis/touch onde `input[capture="environment"]`
 * abre diretamente a câmera traseira nativa do sistema operacional.
 */
export function isMobileTouchDevice(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');

    return coarsePointer || mobileUa;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Não foi possível decodificar a imagem.'));
        };

        img.src = objectUrl;
    });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
}

/**
 * Redimensiona e comprime fotos capturadas por câmera ou galeria no cliente
 * antes do envio (evita limite de 4,5 MB em produção na Vercel e acelera upload em 4G).
 * O navegador já aplica a rotação EXIF ao decodificar para o canvas.
 */
export async function optimizeCapturedImage(
    file: File,
    maxDimension: number = DEFAULT_MAX_DIMENSION,
    quality: number = DEFAULT_QUALITY,
): Promise<File> {
    if (typeof document === 'undefined' || !file.type.startsWith('image/')) {
        return file;
    }

    // Preserva GIFs animados pequenos sem rasterizar
    if (file.type === 'image/gif' && file.size <= COMPRESSION_THRESHOLD_BYTES) {
        return file;
    }

    try {
        let sourceWidth = 0;
        let sourceHeight = 0;
        let drawSource: CanvasImageSource;
        let closeBitmap: (() => void) | null = null;

        if (typeof createImageBitmap === 'function') {
            try {
                const bitmap = await createImageBitmap(file);
                sourceWidth = bitmap.width;
                sourceHeight = bitmap.height;
                drawSource = bitmap;
                closeBitmap = () => bitmap.close();
            } catch {
                const img = await loadImageElement(file);
                sourceWidth = img.naturalWidth || img.width;
                sourceHeight = img.naturalHeight || img.height;
                drawSource = img;
            }
        } else {
            const img = await loadImageElement(file);
            sourceWidth = img.naturalWidth || img.width;
            sourceHeight = img.naturalHeight || img.height;
            drawSource = img;
        }

        if (sourceWidth < 1 || sourceHeight < 1) {
            closeBitmap?.();
            return file;
        }

        const needsResize = sourceWidth > maxDimension || sourceHeight > maxDimension;
        const needsCompression = file.size > COMPRESSION_THRESHOLD_BYTES;
        const isStandardFormat = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);

        if (!needsResize && !needsCompression && isStandardFormat) {
            closeBitmap?.();
            return file;
        }

        const scale = needsResize ? Math.min(maxDimension / sourceWidth, maxDimension / sourceHeight) : 1;
        const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
        const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            closeBitmap?.();
            return file;
        }

        // Fundo branco para evitar fundo preto caso a origem tenha transparência e vire JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);
        closeBitmap?.();

        const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        if (!blob) {
            return file;
        }

        // Se o original já era menor e em formato suportado sem redimensionamento, mantém original
        if (!needsResize && isStandardFormat && blob.size >= file.size) {
            return file;
        }

        const baseName = file.name.replace(/\.[^.]+$/, '') || `foto-insumo-${Date.now()}`;
        return new File([blob], `${baseName}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });
    } catch {
        return file;
    }
}
