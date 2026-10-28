import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('../src/gioco/css/interfaccia.css',import.meta.url),'utf8');
const template=fs.readFileSync(new URL('../src/gioco/template.html',import.meta.url),'utf8');
for(const selector of ['.mc-mainmenu','.mc-menu-content','.mc-menu-choice','.mc-menu-note','.mc-dev-screen','.mc-dev-wrap','.mc-dev-banner'])assert.ok(css.includes(selector+'{'), 'Missing CSS '+selector);
assert.ok(css.includes('position:fixed;inset:0;z-index:180'), 'Menu must overlay gameplay');
assert.ok(template.includes('id="mainMenu"'),'Main menu markup must exist');
assert.ok(template.includes('id="newGameScreen"'),'New game configuration markup must exist');
console.log('Menu style contract OK');
