import assert from 'assert';
import { buildWhatsAppMessage, buildInstructionsText } from '../utils/whatsappHelper.js';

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

    console.log('All tests passed successfully!');
}

runTests();
