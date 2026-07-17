import assert from 'assert';
import { buildWhatsAppMessage, buildInstructionsText, buildClientConfirmationMessage, toWhatsAppJid } from '../utils/whatsappHelper.js';

function runTests() {
    console.log('Running WhatsApp helper tests...');

    const datos = {
        cod_reserva: 'COD_001',
        nombre: 'Juan García López',
        telefono: '612345678',
        fotos: [
            { cod_foto: 'COD_XXX_001', cantidad: 1, tamaño: '10x15' },
            { cod_foto: 'COD_XXX_001', cantidad: 2, tamaño: '10x15' },
            { cod_foto: 'COD_XXX_002', cantidad: 1, tamaño: '20x30' }
        ]
    };

    // Test 1: buildWhatsAppMessage should only return the header (no photos list)
    const expectedWaMessage = 
`COD_001 - Juan García López
612345678`;

    const resultWa = buildWhatsAppMessage(datos);
    assert.strictEqual(resultWa, expectedWaMessage, 'Formatted WhatsApp message does not match expected output');
    console.log('Test 1: Format structured WhatsApp message - PASSED');

    // Test 2: buildInstructionsText should return the header AND the photos list
    const expectedInstructions = 
`COD_001 - Juan García López
612345678

  COD_XXX_001 x 01 - 10x15
  COD_XXX_001 x 02 - 10x15
  COD_XXX_002 x 01 - 20x30`;

    const resultInstructions = buildInstructionsText(datos);
    assert.strictEqual(resultInstructions, expectedInstructions, 'Formatted instructions text does not match expected output');
    console.log('Test 2: Format structured instructions text file - PASSED');

    // Test 3: Empty data for WhatsApp message
    const emptyResultWa = buildWhatsAppMessage({});
    assert.strictEqual(emptyResultWa, '\n', 'Empty data should result in an empty header');
    console.log('Test 3: Empty data for WhatsApp message - PASSED');

    // Test 4: Empty data for instructions text
    const emptyResultInstructions = buildInstructionsText({});
    assert.strictEqual(emptyResultInstructions, '\n\n', 'Empty data should match basic skeleton');
    console.log('Test 4: Empty data for instructions text - PASSED');

    // Test 5: buildClientConfirmationMessage includes order code and price
    const confirmationMsg = buildClientConfirmationMessage({ cod_reserva: 'FL-1234', nombre: 'Juan', precio: 12.5 });
    assert.ok(confirmationMsg.includes('FL-1234'), 'Confirmation message should include order code');
    assert.ok(confirmationMsg.includes('12,50 €'), 'Confirmation message should include formatted price');
    assert.ok(confirmationMsg.includes('Juan'), 'Confirmation message should include client name');
    console.log('Test 5: Client confirmation message includes code and price - PASSED');

    // Test 6: buildClientConfirmationMessage without price omits price line
    const confirmationNoPrice = buildClientConfirmationMessage({ cod_reserva: 'FL-1234' });
    assert.ok(!confirmationNoPrice.includes('Importe a pagar'), 'Confirmation message should omit price line when not provided');
    console.log('Test 6: Client confirmation message omits price when missing - PASSED');

    // Test 7: toWhatsAppJid prepends default country code to local numbers
    assert.strictEqual(toWhatsAppJid('612345678', '34'), '34612345678@s.whatsapp.net', 'Should prepend country code to 9-digit local number');
    console.log('Test 7: toWhatsAppJid prepends country code - PASSED');

    // Test 8: toWhatsAppJid keeps numbers that already include a country code
    assert.strictEqual(toWhatsAppJid('34612345678', '34'), '34612345678@s.whatsapp.net', 'Should keep number unchanged when already including country code');
    console.log('Test 8: toWhatsAppJid keeps existing country code - PASSED');

    // Test 9: toWhatsAppJid returns null for empty input
    assert.strictEqual(toWhatsAppJid(''), null, 'Should return null for empty phone');
    console.log('Test 9: toWhatsAppJid returns null for empty input - PASSED');

    console.log('All tests passed successfully!');
}

runTests();
