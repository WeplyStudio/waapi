
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// Simpan referensi ke bot client
let botClient: any = null;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, phoneNumber, command } = body;

    if (action === 'pair') {
      // Langsung request pairing dari bot
      if (!botClient) {
        return NextResponse.json({ error: 'Bot not initialized' }, { status: 503 });
      }
      
      const code = await botClient.requestPairingCode(phoneNumber);
      return NextResponse.json({ code, success: true });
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
      return NextResponse.json({
        connected: botClient !== null,
        botNumber: botClient?.user?.id || null
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({
    connected: botClient !== null,
    status: 'running'
  });
}

// Export function untuk set bot client dari bot instance
export function setBotClient(client: any) {
  botClient = client;
}
