
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

const BOT_API_URL = 'http://localhost:3001';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, phoneNumber, command } = body;

    if (action === 'pair') {
      // Call bot API server for pairing
      const response = await fetch(`${BOT_API_URL}/api/pair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber })
      });
      
      if (!response.ok) {
        return NextResponse.json({ error: 'Bot not ready' }, { status: 503 });
      }
      
      const data = await response.json();
      return NextResponse.json(data);
    }

    if (action === 'createCommand') {
      // Simpan command langsung
      const commandsPath = path.join(process.cwd(), '../laurine-wabot/command', `${command.name}.js`);
      
      let commandCode = `module.exports = async (m, { client, prefix, reply, text, fquoted }) => {\n`;
      
      if (command.hasMedia) {
        commandCode += `  // TODO: Handle media upload\n`;
      }
      
      if (command.buttons.length > 0 || command.urlButtons.length > 0) {
        commandCode += `  const buttons = [];\n`;
        
        command.buttons.forEach((btn: string, idx: number) => {
          commandCode += `  buttons.push({ buttonId: 'btn${idx}', buttonText: { displayText: '${btn}' }, type: 1 });\n`;
        });
        
        command.urlButtons.forEach((btn: { text: string; url: string }, idx: number) => {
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
      
      return NextResponse.json({ success: true, message: 'Command created successfully' });
    }

    if (action === 'getStatus') {
      try {
        const response = await fetch(`${BOT_API_URL}/api/status`);
        const data = await response.json();
        return NextResponse.json({
          connected: data.connected,
          botNumber: data.devices?.[0] || null
        });
      } catch (error) {
        return NextResponse.json({
          connected: false,
          botNumber: null
        });
      }
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const response = await fetch(`${BOT_API_URL}/api/status`);
    const data = await response.json();
    return NextResponse.json({
      connected: data.connected,
      status: 'running'
    });
  } catch (error) {
    return NextResponse.json({
      connected: false,
      status: 'error'
    });
  }
}
