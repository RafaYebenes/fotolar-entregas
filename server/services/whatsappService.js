import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode'
import path from 'path'
import pino from 'pino'
import fs from 'fs'

let sock = null
let connectionState = 'desconectado'
let lastConnected = null
let currentQRBase64 = null
const sessionPath = process.env.WA_SESSION_PATH || './wa-session'

export async function initWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState(path.resolve(sessionPath))
    const { version } = await fetchLatestBaileysVersion()
    console.log('[WA] Versión WA Web:', version.join('.'))

    sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: false,
        browser: ['Fotolar', 'Chrome', '120.0.0'],
        logger: pino({ level: 'silent' })
    })

    sock.ev.on('connection.update', async ({ qr, connection, lastDisconnect }) => {
        if (qr) {
            currentQRBase64 = await qrcode.toDataURL(qr)
            connectionState = 'desconectado'
            console.log('[WA] Nuevo QR generado. Escanea en /admin/whatsapp-qr')
        }

        if (connection === 'open') {
            connectionState = 'conectado'
            lastConnected = new Date().toISOString()
            currentQRBase64 = null
            console.log('[WA] Sesión conectada:', lastConnected)
        }

        if (connection === 'close') {
            const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut
            console.log('[WA] Conexión cerrada. Código:', statusCode, '| Reconectar:', shouldReconnect)
            
            if (statusCode === DisconnectReason.loggedOut) {
                console.log('[WA] El usuario ha desvinculado la sesión. Limpiando credenciales antiguas...')
                try {
                    const sessionDir = path.resolve(sessionPath)
                    fs.rmSync(sessionDir, { recursive: true, force: true })
                    console.log('[WA] Carpeta de sesión eliminada con éxito.')
                } catch (err) {
                    console.error('[WA] Error al eliminar la carpeta de sesión:', err.message)
                }
                
                connectionState = 'desconectado'
                setTimeout(() => initWhatsApp(), 3000)
            } else {
                connectionState = shouldReconnect ? 'reconectando' : 'desconectado'
                if (shouldReconnect) {
                    setTimeout(() => initWhatsApp(), 3000)
                }
            }
        }
    })

    sock.ev.on('creds.update', saveCreds)
}

export function getStatus() {
    if (process.env.MOCK_WA === 'true') {
        return {
            estado: 'conectado',
            ultimaConexion: new Date().toISOString(),
            qrDisponible: false
        }
    }
    return {
        estado: connectionState,
        ultimaConexion: lastConnected,
        qrDisponible: !!currentQRBase64
    }
}

export function getQRBase64() {
    return currentQRBase64
}

export async function sendZip(zipBuffer, filename, nota) {
    if (process.env.MOCK_WA === 'true') {
        console.log(`[WA MOCK] sendZip called. filename: ${filename}`)
        if (nota) {
            console.log(`[WA MOCK] WhatsApp text message:\n${nota}`)
        }
        console.log(`[WA MOCK] ZIP buffer length: ${zipBuffer.length} bytes (${(zipBuffer.length / 1024 / 1024).toFixed(2)} MB)`)
        return
    }
    if (connectionState !== 'conectado') {
        throw new Error('WA_SESSION_UNAVAILABLE')
    }
    const destination = process.env.WA_DESTINATION
    if (!destination) throw new Error('WA_DESTINATION no configurado')

    if (nota) {
        await sock.sendMessage(destination, { text: nota })
    }
    await sock.sendMessage(destination, {
        document: zipBuffer,
        mimetype: 'application/zip',
        fileName: filename
    })
}

export async function sendTextMessage(jid, text) {
    if (process.env.MOCK_WA === 'true') {
        console.log(`[WA MOCK] sendTextMessage to ${jid}:\n${text}`)
        return
    }
    if (connectionState !== 'conectado') {
        throw new Error('WA_SESSION_UNAVAILABLE')
    }
    if (!jid) throw new Error('JID de destino no válido')

    await sock.sendMessage(jid, { text })
}
