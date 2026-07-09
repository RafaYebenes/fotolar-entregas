import assert from 'assert';
import archiver from 'archiver';
import { buildInstructionsText } from '../utils/whatsappHelper.js';

// We import the buildZip function logic to test it directly
function buildZip(files, instructionsContent) {
    return new Promise((resolve, reject) => {
        const archive = archiver('zip', { zlib: { level: 6 } })
        const chunks = []

        archive.on('data', chunk => chunks.push(chunk))
        archive.on('end', () => resolve(Buffer.concat(chunks)))
        archive.on('error', reject)

        if (instructionsContent) {
            archive.append(instructionsContent, { name: 'instrucciones_impresion.txt' })
        }

        for (const file of files) {
            archive.append(file.buffer, { name: file.originalname })
        }

        archive.finalize()
    })
}

// Simple test to parse ZIP structures and read files
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runZipTest() {
    console.log('Running ZIP generation tests...');

    const datos = {
        cod_reserva: 'COD_123',
        nombre: 'Maria Gomez',
        telefono: '600000000',
        fotos: [
            { cod_foto: 'COD_123_001', cantidad: 2, tamaño: '10x15' },
            { cod_foto: 'COD_123_002', cantidad: 1, tamaño: '15x20' }
        ]
    };

    const instructions = buildInstructionsText(datos);
    const mockFiles = [
        { originalname: 'COD_123_001.jpg', buffer: Buffer.from('fake-image-1') },
        { originalname: 'COD_123_002.jpg', buffer: Buffer.from('fake-image-2') }
    ];

    const zipBuffer = await buildZip(mockFiles, instructions);
    
    // Save to scratch space to inspect it
    const tempDir = path.resolve('./server/tests/temp');
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
    }
    const zipPath = path.join(tempDir, 'test.zip');
    fs.writeFileSync(zipPath, zipBuffer);

    // Use unzip -l to list files and unzip -p to print instructions
    const listResult = spawnSync('unzip', ['-l', zipPath], { encoding: 'utf8' });
    console.log('ZIP content listing:');
    console.log(listResult.stdout);

    assert.ok(listResult.stdout.includes('instrucciones_impresion.txt'), 'ZIP does not contain instrucciones_impresion.txt');
    assert.ok(listResult.stdout.includes('COD_123_001.jpg'), 'ZIP does not contain COD_123_001.jpg');
    assert.ok(listResult.stdout.includes('COD_123_002.jpg'), 'ZIP does not contain COD_123_002.jpg');

    const printResult = spawnSync('unzip', ['-p', zipPath, 'instrucciones_impresion.txt'], { encoding: 'utf8' });
    console.log('Instructions file content inside ZIP:');
    console.log(printResult.stdout);

    const expectedContent = 
`COD_123 - Maria Gomez
600000000

  COD_123_001 x 02 - 10x15
  COD_123_002 x 01 - 15x20`;

    assert.strictEqual(printResult.stdout.trim(), expectedContent.trim(), 'Instructions file content inside ZIP is incorrect');

    // Clean up
    fs.unlinkSync(zipPath);
    fs.rmdirSync(tempDir);

    console.log('ZIP generation tests - PASSED');
}

runZipTest().catch(err => {
    console.error('ZIP generation test FAILED:', err);
    process.exit(1);
});
