
'use client';

import { useState, useEffect } from 'react';
import { HoverEffect } from '@/components/ui/card-hover-effect';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [pairingCode, setPairingCode] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [showCommandBuilder, setShowCommandBuilder] = useState(false);

  const handlePair = async () => {
    try {
      const response = await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pair', phoneNumber }),
      });
      const data = await response.json();
      if (data.code) {
        setPairingCode(data.code);
      }
    } catch (error) {
      console.error('Pairing error:', error);
    }
  };

  const menuItems = [
    {
      title: 'Pairing Device',
      description: 'Connect your WhatsApp device with pairing code',
    },
    {
      title: 'Command Builder',
      description: 'Create custom commands with buttons, lists, and more',
    },
    {
      title: 'Session Manager',
      description: 'Manage active sessions and auto-cleanup',
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-5xl font-bold text-center mb-4 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            WhatsApp Bot Dashboard
          </h1>
          <p className="text-center text-zinc-400 mb-12">
            Manage your WhatsApp bot with ease
          </p>
        </motion.div>

        <HoverEffect items={menuItems} />

        {/* Pairing Section */}
        <motion.div
          className="mt-12 bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 border border-slate-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold mb-6">Device Pairing</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Phone Number (with country code)
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="628123456789"
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handlePair}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity"
            >
              Generate Pairing Code
            </button>
            {pairingCode && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 p-6 bg-green-900/30 border border-green-500 rounded-lg"
              >
                <p className="text-sm text-green-400 mb-2">Your Pairing Code:</p>
                <p className="text-4xl font-mono font-bold text-green-300">
                  {pairingCode}
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Command Builder Button */}
        <motion.button
          onClick={() => setShowCommandBuilder(!showCommandBuilder)}
          className="mt-8 w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-4 px-6 rounded-lg hover:opacity-90 transition-opacity"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {showCommandBuilder ? 'Hide' : 'Open'} Command Builder
        </motion.button>

        {/* Command Builder Section */}
        {showCommandBuilder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-8"
          >
            <CommandBuilder />
          </motion.div>
        )}
      </div>
    </div>
  );
}

function CommandBuilder() {
  const [commandName, setCommandName] = useState('');
  const [responseText, setResponseText] = useState('');
  const [footer, setFooter] = useState('');
  const [buttons, setButtons] = useState<string[]>([]);
  const [urlButtons, setUrlButtons] = useState<{ text: string; url: string }[]>([]);
  const [useQuote, setUseQuote] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const handleSaveCommand = async () => {
    const command = {
      name: commandName,
      response: responseText,
      footer,
      buttons,
      urlButtons,
      useQuote,
      hasMedia: !!mediaFile,
    };

    try {
      await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'createCommand', command }),
      });
      alert('Command created successfully!');
    } catch (error) {
      console.error('Error creating command:', error);
    }
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 border border-slate-700">
      <h2 className="text-3xl font-bold mb-6">Command Builder</h2>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Command Name</label>
          <input
            type="text"
            value={commandName}
            onChange={(e) => setCommandName(e.target.value)}
            placeholder="test"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Response Text</label>
          <textarea
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Enter response message"
            rows={4}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Footer (Optional)</label>
          <input
            type="text"
            value={footer}
            onChange={(e) => setFooter(e.target.value)}
            placeholder="Footer text"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={useQuote}
              onChange={(e) => setUseQuote(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Use Quote/Reply</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Media File (Optional)</label>
          <input
            type="file"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            accept="image/*,video/*,audio/*"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Regular Buttons</label>
          <div className="space-y-2">
            {buttons.map((btn, idx) => (
              <input
                key={idx}
                type="text"
                value={btn}
                onChange={(e) => {
                  const newButtons = [...buttons];
                  newButtons[idx] = e.target.value;
                  setButtons(newButtons);
                }}
                placeholder={`Button ${idx + 1}`}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            ))}
            <button
              onClick={() => setButtons([...buttons, ''])}
              className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              + Add Button
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">URL Buttons</label>
          <div className="space-y-2">
            {urlButtons.map((btn, idx) => (
              <div key={idx} className="flex space-x-2">
                <input
                  type="text"
                  value={btn.text}
                  onChange={(e) => {
                    const newUrlButtons = [...urlButtons];
                    newUrlButtons[idx].text = e.target.value;
                    setUrlButtons(newUrlButtons);
                  }}
                  placeholder="Button Text"
                  className="flex-1 px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="url"
                  value={btn.url}
                  onChange={(e) => {
                    const newUrlButtons = [...urlButtons];
                    newUrlButtons[idx].url = e.target.value;
                    setUrlButtons(newUrlButtons);
                  }}
                  placeholder="URL"
                  className="flex-1 px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            ))}
            <button
              onClick={() => setUrlButtons([...urlButtons, { text: '', url: '' }])}
              className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              + Add URL Button
            </button>
          </div>
        </div>

        <button
          onClick={handleSaveCommand}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity"
        >
          Save Command
        </button>
      </div>
    </div>
  );
}
