import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, 'dashboard inline JS exists');
const elements = new Map();
function elem(id) {
  if (elements.has(id)) return elements.get(id);
  const e = { id, value: id === 'restaurant' ? 'Mangal Steakhouse · DEMO' : id === 'statusFilter' ? 'all' : '', innerHTML: '', textContent: '', files: [], style: {}, attrs: {}, classList: { toggle() {}, add() {}, remove() {} },
    getContext: () => ({ scale() {}, clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {}, fillRect() {}, save() {}, translate() {}, rotate() {}, restore() {} }),
    click() {}, setAttribute(k,v){this.attrs[k]=v}, appendChild(){}, remove() {} };
  elements.set(id, e); return e;
}
const document = { getElementById: elem, createElement: () => elem('download-link') };
const context = { document, window: { devicePixelRatio: 1 }, URL: { createObjectURL: () => 'blob:demo', revokeObjectURL() {} }, Blob, Date, console, setTimeout, clearTimeout };
vm.runInNewContext(script, context, { timeout: 1500 });
const assertIncludes = (s, part, msg) => assert.ok(String(s).includes(part), `${msg}; missing ${part}`);
assertIncludes(elem('restaurant').innerHTML, 'Mangal Steakhouse', 'first restaurant is selectable');
assertIncludes(elem('stats').innerHTML, 'Позиций на контроле', 'summary cards render');
assertIncludes(elem('rows').innerHTML, 'Сливки 20%', 'stock rows render');
assertIncludes(elem('rows').innerHTML, 'Нет товара', 'zero stock is classified');
assertIncludes(elem('rows').innerHTML, 'Ниже минимума', 'low stock is classified');
assertIncludes(elem('insight').textContent, 'Сливки 20%', 'insight prioritizes missing product');

elem('restaurant').value = 'Old City Cafe · DEMO'; elem('restaurant').onchange();
assertIncludes(elem('rows').innerHTML, 'Огурцы', 'restaurant switch changes inventory');
assertIncludes(elem('rows').innerHTML, 'Old City Cafe', 'rows follow selected branch');

elem('search').value = 'Мацони'; elem('search').oninput();
assert.equal((elem('rows').innerHTML.match(/<tr>/g)||[]).length, 1, 'search returns one matching row');
elem('statusFilter').value = 'all'; elem('search').value = ''; elem('search').oninput();
elem('statusFilter').value = 'low'; elem('statusFilter').onchange();
assert.equal((elem('rows').innerHTML.match(/<tr>/g)||[]).length, 1, 'status filter returns zero-stock row');

const upload = elem('csvFile'); upload.files = [{ text: async () => 'name,category,qty,min,unit,restaurant\nWater,Drinks,3,5,l,Test Cafe\nBroken row,Drinks,,5,l,Test Cafe' }];
elem('statusFilter').value = 'all';
await upload.onchange({ target: upload });
assert.equal(elem('restaurant').value, 'Test Cafe · CSV', 'CSV import creates/selects imported restaurant');
assertIncludes(elem('rows').innerHTML, 'Water', 'CSV row is imported');
assertIncludes(elem('rows').innerHTML, 'Ошибка данных', 'missing quantity is flagged');

const wf = JSON.parse(readFileSync(new URL('./n8n-stock-monitor-template.json', import.meta.url), 'utf8'));
assert.equal(wf.active, false, 'workflow remains inactive');
assert.equal(wf.nodes.length, 3, 'workflow has webhook, code, and response nodes');
const code = wf.nodes.find(n => n.name.includes('(Code)')).parameters.jsCode;
new Function('$input', code);
const runCode = new Function('$input', code);
const out = runCode({ first: () => ({ json: { body: { tenant_id: 'test', restaurant_id: 'r1', rows: [
  { name: 'beef', unit: 'kg', qty: 8.4, min: 12 }, { name: 'cream', unit: 'l', qty: 0, min: 4 },
  { name: 'broken', unit: 'kg', qty: '?', min: 2 }, { name: 'duplicate', unit: 'kg', qty: 1, min: 2 }, { name: 'duplicate', unit: 'kg', qty: 2, min: 2 }
] } } }) });
assert.deepEqual(JSON.parse(JSON.stringify(out[0].json.counts)), { out_of_stock: 1, below_minimum: 2, normal: 1, invalid: 1, duplicate: 1 });
assert.ok(html.includes('DEMO DATA'), 'demo disclosure exists');
console.log('PASS: dashboard render, branch switching, search, status filter, CSV import/validation; workflow JSON and deterministic classification');
