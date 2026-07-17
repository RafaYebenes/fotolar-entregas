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
 *   {cod_foto_2} x {cantidad} - [{tipo}] (sin tamaño de impresión)
 *   ...
 *
 * Items without a print size (non-photo files, e.g. PDF/Word) show their
 * file type instead so the shop doesn't attempt to print a photo size for them.
 *
 * @param {Object} datos
 * @param {string} datos.cod_reserva
 * @param {string} datos.nombre
 * @param {string} datos.telefono
 * @param {Array<Object>} datos.fotos
 * @param {string} datos.fotos[].cod_foto
 * @param {number|string} datos.fotos[].cantidad
 * @param {string} [datos.fotos[].tamaño]
 * @param {string} [datos.fotos[].tipo]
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
            const tipo = (foto.tipo || '').trim();
            const detalle = tam ? tam : `[${tipo || 'Archivo'}] (sin tamaño de impresión)`;
            lines.push(`  ${cod} x ${qty} - ${detalle}`);
        }
    }

    return lines.join('\n');
}

/**
 * Builds the client-facing confirmation message sent once the order has
 * been registered (received on the Fotolar WhatsApp number).
 *
 * @param {Object} datos
 * @param {string} datos.cod_reserva
 * @param {string} datos.nombre
 * @param {number|string} datos.precio - Total amount to pay, in euros.
 * @returns {string} Formatted confirmation message
 */
export function buildClientConfirmationMessage(datos) {
    if (!datos) return '';
    const { cod_reserva = '', nombre = '', precio } = datos;
    const saludo = (nombre || '').trim() ? `Hola ${nombre.trim()},` : 'Hola,';
    const precioNum = Number(precio);
    const precioTxt = Number.isFinite(precioNum) ? `${precioNum.toFixed(2).replace('.', ',')} €` : null;

    const lines = [
        `${saludo} tu pedido en *Fotolar* ha quedado registrado ✅`,
        '',
        `🏷️ Código de pedido: ${(cod_reserva || '').trim()}`
    ];

    if (precioTxt) {
        lines.push(`💰 Importe a pagar: ${precioTxt}`);
    }

    lines.push('', 'Muestra este código en el mostrador de la tienda para recoger tus fotos. ¡Gracias por confiar en nosotros!');

    return lines.join('\n');
}

/**
 * Normalizes a local phone number into a WhatsApp JID, prepending the
 * default country code when the number doesn't already include one.
 *
 * @param {string} phone - Raw phone number (e.g. "600123456").
 * @param {string} [defaultCountryCode] - Country code without '+' (e.g. "34").
 * @returns {string|null} JID (e.g. "34600123456@s.whatsapp.net") or null if invalid.
 */
export function toWhatsAppJid(phone, defaultCountryCode = process.env.WA_COUNTRY_CODE || '34') {
    if (!phone) return null;
    const digits = String(phone).replace(/\D/g, '');
    if (!digits) return null;

    const withCountryCode = digits.length <= 9 ? `${defaultCountryCode}${digits}` : digits;
    return `${withCountryCode}@s.whatsapp.net`;
}
