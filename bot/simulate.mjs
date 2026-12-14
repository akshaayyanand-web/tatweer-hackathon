// Try the WhatsApp bot in your terminal. No Meta account or internet needed.
//
//   node bot/simulate.mjs
//
// Type like you would in WhatsApp. Extra commands:
//   b1, b2, b3 ...        press a button (or pick from a list) in the last message
//   /loc 23.12 53.77      send a location pin
//   /days 7               jump 7 days ahead (to test the weekly trend)
//   /state                show what the bot has saved
//   /quit                 leave
import readline from 'node:readline';
import { stdin, stdout } from 'node:process';
import { handle } from './src/conversation.js';

let state = null;
let lastButtons = [];
let dayOffset = 0;
const today = () => new Date(Date.now() + dayOffset * 86400000).toISOString().slice(0, 10);

function show(out) {
  for (const m of out) {
    console.log(`\n\x1b[32mMizan:\x1b[0m ${m.text}`);
    if (m.image) console.log('  (picture: app/img/bucket-test.png)');
    const options = m.buttons || m.list?.rows;
    if (options?.length) {
      console.log(options.map((b, i) => `  [b${i + 1}] ${b.title}`).join('\n'));
      lastButtons = options;
    }
  }
}

const rl = readline.createInterface({ input: stdin, output: stdout, terminal: stdin.isTTY });
console.log('Mizan WhatsApp simulator. Say hi (or مرحبا) to start. /quit to leave.');
rl.setPrompt('\n\x1b[36mYou:\x1b[0m ');
rl.prompt();

for await (const raw of rl) {
  const line = raw.trim();
  if (!stdin.isTTY) console.log(line); // show piped input as if typed
  if (line === '/quit') break;
  if (!line) { rl.prompt(); continue; }
  if (line === '/state') { console.log(JSON.stringify(state, null, 2)); rl.prompt(); continue; }
  if (line.startsWith('/days')) {
    dayOffset += Number(line.split(/\s+/)[1]) || 7;
    console.log(`(It is now ${today()})`);
    rl.prompt();
    continue;
  }

  let input = { kind: 'text', text: line };
  const press = line.match(/^b(\d{1,2})$/i);
  if (press && lastButtons[press[1] - 1]) {
    const b = lastButtons[press[1] - 1];
    input = { kind: 'button', id: b.id, title: b.title };
  }
  const loc = line.match(/^\/loc\s+(-?[\d.]+)[\s,]+(-?[\d.]+)/);
  if (loc) input = { kind: 'location', lat: Number(loc[1]), lon: Number(loc[2]) };

  const result = handle(state, input, { today: today() });
  state = result.deleted ? null : result.state;
  show(result.out);
  for (const e of result.effects) console.log(`\x1b[2m(would add to the shared map: ${e.wellDsm.toFixed(2)} dS/m, ${e.date})\x1b[0m`);
  rl.prompt();
}
rl.close();
