/**
 * Builds a structured WhatsApp message text (header only).
 * 
 * Format:
 * {cod_reserva} - {nombre}
 * {telefono}
 * 
 * @param {Object} datos
 * @param {string} datos.cod_reserva
 * @param {string} datos.nombre
 * @param {string} datos.telefono
 * @returns {string} Formatted message
 */
export function buildWhatsAppMessage(datos) {
    if (!datos) return '';
    const { cod_reserva = '', nombre = '', telefono = '' } = datos;
    const namePart = (nombre || '').trim() ? ` - ${(nombre || '').trim()}` : '';
    return `${(cod_reserva || '').trim()}${namePart}\n${(telefono || '').trim()}`;
}

/**
 * Builds the content for instructions.txt inside the ZIP file.
 * 
 * Format:
 * {cod_reserva} - {nombre}
 * {telefono}
 * 
 *   {cod_foto_1} x {cantidad} - {tamaño}
 *   {cod_foto_2} x {cantidad} - {tamaño}
 *   ...
 * 
 * @param {Object} datos
 * @param {string} datos.cod_reserva
 * @param {string} datos.nombre
 * @param {string} datos.telefono
 * @param {Array<Object>} datos.fotos
 * @param {string} datos.fotos[].cod_foto
 * @param {number|string} datos.fotos[].cantidad
 * @param {string} datos.fotos[].tamaño
 * @returns {string} Formatted instructions content
 */
export function buildInstructionsText(datos) {
    if (!datos) return '';
    const { cod_reserva = '', nombre = '', telefono = '', fotos = [] } = datos;

    const namePart = (nombre || '').trim() ? ` - ${(nombre || '').trim()}` : '';
    const lines = [
        `${(cod_reserva || '').trim()}${namePart}`,
        `${(telefono || '').trim()}`,
        '' // Empty line separator
    ];

    if (Array.isArray(fotos)) {
        for (const foto of fotos) {
            if (!foto) continue;
            const cod = (foto.cod_foto || '').trim();
            const qty = String(foto.cantidad || 0).padStart(2, '0');
            const tam = (foto.tamaño || '').trim();
            lines.push(`  ${cod} x ${qty} - ${tam}`);
        }
    }

    return lines.join('\n');
}
