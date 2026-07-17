// Tipos de fichero admitidos en la subida (lista blanca por seguridad)
export const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'bmp', 'tif', 'tiff'];
export const DOCUMENT_EXTENSIONS = ['pdf', 'doc', 'docx'];
export const ALLOWED_EXTENSIONS = [...IMAGE_EXTENSIONS, ...DOCUMENT_EXTENSIONS];

export function getFileExtension(filename = '') {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

// Solo se admiten imágenes, PDF y Word: bloquea ZIPs, ejecutables y otros ficheros potencialmente peligrosos
export function isAllowedFile(file) {
    return ALLOWED_EXTENSIONS.includes(getFileExtension(file.name));
}

export function isImageFile(file) {
    if (file.type && file.type.startsWith('image/')) return true;
    return IMAGE_EXTENSIONS.includes(getFileExtension(file.name));
}

export function getFileTypeLabel(filename = '') {
    const ext = getFileExtension(filename);
    if (IMAGE_EXTENSIONS.includes(ext)) return 'Imagen';
    if (ext === 'pdf') return 'PDF';
    if (ext === 'doc' || ext === 'docx') return 'Word';
    return 'Archivo';
}
