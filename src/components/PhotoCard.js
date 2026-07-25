import { SIZE_PRICES, deleteFile, updateFileSize, updateFileQuantity, getUnitPrice } from '../state.js';
import { getFileTypeLabel } from '../utils/fileType.js';

export function createPhotoCard(item) {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.setAttribute('data-id', item.id);

    const isImage = item.isPhoto !== undefined ? item.isPhoto : (item.file ? item.file.type.startsWith('image/') : true);

    const unitPrice = getUnitPrice(item.size);
    const price = unitPrice * item.quantity;
    
    const p9x13 = getUnitPrice('9x13');
    const p10x15 = getUnitPrice('10x15');
    const p13x18 = getUnitPrice('13x18');
    const p15x20 = getUnitPrice('15x20');
    const p20x20 = getUnitPrice('20x20');
    const p20x25 = getUnitPrice('20x25');
    const p20x30 = getUnitPrice('20x30');
    const p30x30 = getUnitPrice('30x30');
    const p30x40 = getUnitPrice('30x40');

    card.innerHTML = `
        <div class="photo-preview-container">
            ${isImage
                ? `<img src="${item.previewUrl}" alt="${item.name}" class="photo-preview">`
                : `<div class="photo-preview photo-preview-file">📄</div>`}
        </div>
        <div class="photo-config">
            <div class="photo-meta">
                <span class="photo-name" title="${item.name}">${item.name}</span>
                <button type="button" class="btn-delete-photo" title="Eliminar foto">×</button>
            </div>
            <div class="config-rows">
                ${isImage ? `
                <div class="select-wrapper">
                    <label>Tamaño</label>
                    <select class="select-input size-select">
                        <option value="9x13"  ${item.size === '9x13'  ? 'selected' : ''}>9x13 cm (${p9x13.toFixed(2).replace('.', ',')}€)</option>
                        <option value="10x15" ${item.size === '10x15' ? 'selected' : ''}>10x15 cm (${p10x15.toFixed(2).replace('.', ',')}€)</option>
                        <option value="13x18" ${item.size === '13x18' ? 'selected' : ''}>13x18 cm (${p13x18.toFixed(2).replace('.', ',')}€)</option>
                        <option value="15x20" ${item.size === '15x20' ? 'selected' : ''}>15x20 cm (${p15x20.toFixed(2).replace('.', ',')}€)</option>
                        <option value="20x20" ${item.size === '20x20' ? 'selected' : ''}>20x20 cm (${p20x20.toFixed(2).replace('.', ',')}€)</option>
                        <option value="20x25" ${item.size === '20x25' ? 'selected' : ''}>20x25 cm (${p20x25.toFixed(2).replace('.', ',')}€)</option>
                        <option value="20x30" ${item.size === '20x30' ? 'selected' : ''}>20x30 cm (${p20x30.toFixed(2).replace('.', ',')}€)</option>
                        <option value="30x30" ${item.size === '30x30' ? 'selected' : ''}>30x30 cm (${p30x30.toFixed(2).replace('.', ',')}€)</option>
                        <option value="30x40" ${item.size === '30x40' ? 'selected' : ''}>30x40 cm (${p30x40.toFixed(2).replace('.', ',')}€)</option>
                    </select>
                </div>` : `
                <div class="file-type-wrapper">
                    <label>Tipo de archivo</label>
                    <span class="file-type-badge">${getFileTypeLabel(item.name)}</span>
                </div>`}
            </div>
            <div class="quantity-section">
                <span class="item-price">${price.toFixed(2).replace('.', ',')} €</span>
                <div class="quantity-controls">
                    <button type="button" class="btn-qty btn-qty-minus">-</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button type="button" class="btn-qty btn-qty-plus">+</button>
                </div>
            </div>
        </div>
    `;

    // Asignación de event listeners de forma programática
    const btnDelete = card.querySelector('.btn-delete-photo');
    btnDelete.addEventListener('click', () => {
        deleteFile(item.id);
    });

    const selectSize = card.querySelector('.size-select');
    if (selectSize) {
        selectSize.addEventListener('change', (e) => {
            updateFileSize(item.id, e.target.value);
        });
    }

    const btnMinus = card.querySelector('.btn-qty-minus');
    btnMinus.addEventListener('click', () => {
        updateFileQuantity(item.id, -1);
    });

    const btnPlus = card.querySelector('.btn-qty-plus');
    btnPlus.addEventListener('click', () => {
        updateFileQuantity(item.id, 1);
    });

    return card;
}
