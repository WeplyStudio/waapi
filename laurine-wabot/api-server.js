
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

let pairingCodeCallback = null;
let connectedDevices = new Map();

// Endpoint untuk pairing
app.post('/api/pair', async (req, res) => {
  const { phoneNumber } = req.body;
  
  if (pairingCodeCallback) {
    const code = await pairingCodeCallback(phoneNumber);
    res.json({ code, success: true });
  } else {
    res.status(500).json({ error: 'Bot not ready' });
  }
});

// Endpoint untuk membuat command
app.post('/api/command', (req, res) => {
  const command = req.body;
  const commandsPath = path.join(__dirname, 'command', `${command.name}.js`);
  
  let commandCode = `module.exports = async (m, { client, prefix, reply, text, fquoted }) => {\n`;
  
  if (command.hasMedia) {
    commandCode += `  // TODO: Handle media upload\n`;
  }
  
  if (command.buttons.length > 0 || command.urlButtons.length > 0) {
    commandCode += `  const buttons = [];\n`;
    
    command.buttons.forEach((btn, idx) => {
      commandCode += `  buttons.push({ buttonId: 'btn${idx}', buttonText: { displayText: '${btn}' }, type: 1 });\n`;
    });
    
    command.urlButtons.forEach((btn, idx) => {
      commandCode += `  buttons.push({ index: ${idx + 1}, urlButton: { displayText: '${btn.text}', url: '${btn.url}' } });\n`;
    });
    
    commandCode += `  await client.sendMessage(m.chat, {\n`;
    commandCode += `    text: \`${command.response}\`,\n`;
    if (command.footer) {
      commandCode += `    footer: '${command.footer}',\n`;
    }
    commandCode += `    templateButtons: buttons\n`;
    commandCode += `  }${command.useQuote ? ', { quoted: fquoted.packSticker }' : ''});\n`;
  } else {
    commandCode += `  await reply(\`${command.response}\`);\n`;
  }
  
  commandCode += `};\n\n`;
  commandCode += `module.exports.command = ['${command.name}'];\n`;
  
  fs.writeFileSync(commandsPath, commandCode);
  
  res.json({ success: true, message: 'Command created successfully' });
});

// Endpoint untuk cek status device
app.get('/api/status', (req, res) => {
  res.json({
    connected: connectedDevices.size > 0,
    devices: Array.from(connectedDevices.keys())
  });
});

// Endpoint untuk hapus session
app.post('/api/session/clear', (req, res) => {
  const { deviceId } = req.body;
  const sessionPath = path.join(__dirname, 'sessions');
  
  try {
    if (fs.existsSync(sessionPath)) {
      fs.rmSync(sessionPath, { recursive: true, force: true });
      fs.mkdirSync(sessionPath);
    }
    connectedDevices.delete(deviceId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = {
  startApiServer: (port = 3001) => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`API Server running on port ${port}`);
    });
  },
  setPairingCallback: (callback) => {
    pairingCodeCallback = callback;
  },
  registerDevice: (deviceId) => {
    connectedDevices.set(deviceId, Date.now());
  },
  unregisterDevice: (deviceId) => {
    connectedDevices.delete(deviceId);
  }
};
