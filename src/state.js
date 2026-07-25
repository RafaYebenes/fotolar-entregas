import { isAllowedFile, isImageFile } from './utils/fileType.js';

// Configuración de Precios de Impresión (en Euros por unidad — precios base fotolar.es)
export const SIZE_PRICES = {
    '9x13':  0.50,
    '10x15': 0.60,
    '13x18': 0.80,
    '15x20': 1.00,
    '20x20': 1.50,
    '20x25': 2.50,
    '20x30': 3.00,
    '30x30': 4.00,
    '30x40': 4.99
};

// Nombres descriptivos de tamaños
export const SIZE_LABELS = {
    '9x13':  '9x13 cm',
    '10x15': '10x15 cm',
    '13x18': '13x18 cm',
    '15x20': '15x20 cm',
    '20x20': '20x20 cm',
    '20x25': '20x25 cm',
    '20x30': '20x30 cm',
    '30x30': '30x30 cm',
    '30x40': '30x40 cm'
};

// Estado inicial de la aplicación
const initialState = {
    files: [], // Array de objetos { id, file, previewUrl, name, size, quantity }
    orderCode: '',
    source: '', // Origen por defecto vacío
    kiosk: '',
    zipBlob: null,
    zipName: '',
    client: {
        name: '',
        phone: ''
    }
};

// Clon profundo básico del estado inicial para el reinicio
let appState = { ...initialState, files: [], client: { ...initialState.client } };

const listeners = new Set();

// Suscribirse a los cambios del estado
export function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

// Notificar a todos los suscriptores
export function notify() {
    listeners.forEach(listener => listener({ ...appState }));
}

// Obtener el estado actual (copia de sólo lectura)
export function getState() {
    return { ...appState };
}

// Acciones para modificar el estado

export function addFiles(fileList) {
    let filesAdded = 0;
    const rejected = [];

    for (let i = 0; i < fileList.length; i++) {
        const item = fileList[i];

        let file, size = '10x15', quantity = 1;

        if (item instanceof File) {
            file = item;
        } else if (item && item.file instanceof File) {
            file = item.file;
            if (item.size) size = item.size;
            if (item.quantity) quantity = item.quantity;
        } else {
            continue;
        }

        // Bloquear ZIPs, ejecutables u otros ficheros no admitidos: solo imágenes, PDF y Word
        if (!isAllowedFile(file)) {
            rejected.push(file.name);
            continue;
        }

        const isPhoto = isImageFile(file);

        // Crear objeto local
        const id = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        const previewUrl = URL.createObjectURL(file);

        appState.files.push({
            id: id,
            file: file,
            previewUrl: previewUrl,
            name: file.name,
            isPhoto: isPhoto,
            // El tamaño de impresión solo aplica a fotos; el resto de archivos no lo llevan
            size: isPhoto ? size : null,
            quantity: quantity
        });
        filesAdded++;
    }

    if (filesAdded > 0) {
        notify();
    }

    return { added: filesAdded, rejected };
}

export function deleteFile(id) {
    const fileObj = appState.files.find(f => f.id === id);
    if (fileObj && fileObj.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(fileObj.previewUrl);
    }
    
    appState.files = appState.files.filter(f => f.id !== id);
    notify();
}

export function updateFileSize(id, newSize) {
    const fileObj = appState.files.find(f => f.id === id);
    if (fileObj) {
        fileObj.size = newSize;
        notify();
    }
}

export function updateFileQuantity(id, change) {
    const fileObj = appState.files.find(f => f.id === id);
    if (fileObj) {
        const newQty = fileObj.quantity + change;
        if (newQty >= 1 && newQty <= 99) {
            fileObj.quantity = newQty;
            notify();
        }
    }
}

export function setConnectionInfo({ source, kiosk }) {
    if (source) appState.source = source;
    if (kiosk) appState.kiosk = kiosk;
    notify();
}

export function setClientInfo(clientData) {
    appState.client = { ...appState.client, ...clientData };
    notify();
}

export function setOrderDetails({ orderCode, zipBlob, zipName }) {
    appState.orderCode = orderCode;
    appState.zipBlob = zipBlob;
    appState.zipName = zipName;
    notify();
}

export function restartOrder() {
    // Revocar preview URLs para evitar fugas de memoria
    appState.files.forEach(item => {
        if (item.previewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(item.previewUrl);
        }
    });
    
    appState.files = [];
    appState.orderCode = '';
    appState.zipBlob = null;
    appState.zipName = '';
    appState.client = {
        name: '',
        phone: ''
    };
    
    notify();
}

// selectores de conveniencia

export function getSizeCopies(size) {
    let count = 0;
    appState.files.forEach(item => {
        if (item.size === size) {
            count += item.quantity;
        }
    });
    return count;
}

export function getUnitPrice(size, totalQuantity = getSizeCopies(size)) {
    if (size === '9x13') {
        if (totalQuantity >= 100) return 0.18;
        if (totalQuantity >= 50) return 0.26;
        if (totalQuantity >= 6) return 0.28;
        return 0.50;
    }
    if (size === '10x15') {
        if (totalQuantity >= 250) return 0.17;
        if (totalQuantity >= 100) return 0.20;
        if (totalQuantity >= 50) return 0.28;
        if (totalQuantity >= 6) return 0.30;
        return 0.60;
    }
    return SIZE_PRICES[size] || 0.25;
}

export function getTotals() {
    let totalPhotos = appState.files.length;
    let totalCopies = 0;
    let totalPrice = 0;
    
    appState.files.forEach(item => {
        totalCopies += item.quantity;
        const unitPrice = getUnitPrice(item.size);
        totalPrice += unitPrice * item.quantity;
    });
    
    return { totalPhotos, totalCopies, totalPrice };
}
