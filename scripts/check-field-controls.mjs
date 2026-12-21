import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync('src/field-world.tsx', 'utf8');
assert.match(source, /const joyBaseRef = useRef<HTMLDivElement>\(null\)/, 'Joystick base ref must exist');
assert.match(source, /onPointerDown=\{onJoyDown\} onPointerMove=\{onJoyMove\}/, 'Joystick must accept pointer input');
assert.match(source, /onLostPointerCapture=\{onJoyUp\}/, 'Joystick must release movement if pointer capture is lost');
assert.match(source, /className="relative h-20 w-20[^\"]*border-yellow-300/, 'Joystick must have a prominent, visible hit area');
assert.match(source, /bg-yellow-300 shadow-lg/, 'Joystick thumb must contrast with the base');
assert.doesNotMatch(source, /\{touchMode\s*&&\s*\(/, 'Joystick must not be hidden on desktop/non-touch devices');
assert.match(source, /KeyW.*ArrowUp/s, 'Keyboard movement must remain available');
assert.match(source, /const MAX_SPEED = 1\.65/, 'Deliberate walking speed must remain intact');
assert.match(source, /const BRAKE = 14/, 'Firm stop behavior must remain intact');
console.log('Field controls passed: visible joystick, pointer capture, keyboard fallback, walking speed and braking.');
