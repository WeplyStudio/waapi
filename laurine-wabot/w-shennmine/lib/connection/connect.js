const fs = require('fs');
const path = require('path');

exports.konek = async ({ client, update, clientstart, DisconnectReason, Boom }) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
        let reason = new Boom(lastDisconnect?.error)?.output.statusCode;
        
        // Auto cleanup session on logout
        if (reason === DisconnectReason.loggedOut) {
            console.log(`device logged out, cleaning up session...`);
            const sessionPath = path.join(__dirname, '../../../sessions');
            try {
                if (fs.existsSync(sessionPath)) {
                    fs.rmSync(sessionPath, { recursive: true, force: true });
                    fs.mkdirSync(sessionPath);
                    console.log('Session cleaned successfully');
                }
            } catch (error) {
                console.error('Error cleaning session:', error);
            }
            process.exit();
        }
        
        if (reason === DisconnectReason.badSession) {
            console.log(`bad session file, please delete session and scan again`);
            process.exit();
        } else if (reason === DisconnectReason.connectionClosed) {
            console.log("connection closed, reconnecting....");
            clientstart();
        } else if (reason === DisconnectReason.connectionLost) {
            console.log("connection lost from server, reconnecting...");
            clientstart();
        } else if (reason === DisconnectReason.connectionReplaced) {
            console.log("connection replaced, cleaning session...");
            const sessionPath = path.join(__dirname, '../../../sessions');
            try {
                if (fs.existsSync(sessionPath)) {
                    fs.rmSync(sessionPath, { recursive: true, force: true });
                    fs.mkdirSync(sessionPath);
                }
            } catch (error) {
                console.error('Error cleaning session:', error);
            }
            process.exit();
        } else if (reason === DisconnectReason.restartRequired) {
            console.log("restart required, restarting...");
            clientstart();
        } else if (reason === DisconnectReason.timedOut) {
            console.log("connection timedout, reconnecting...");
            clientstart();
        } else {
            console.log(`unknown disconnectReason: ${reason}|${connection}`);
            clientstart();
        }
    } else if (connection === "open") {
        client.newsletterFollow("120363297591152843@newsletter")
        console.log('berhasil tersambung')
    }
}
