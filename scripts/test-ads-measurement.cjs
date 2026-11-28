const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync('src/lib/ads-measurement.ts', 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText;
const storage = new Map();
const context = { exports: {}, window: {}, sessionStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) } };
vm.runInNewContext(code, context);
const api = context.exports;
api.recordBookingRequest('');
assert.equal(context.window.dataLayer, undefined);
api.recordBookingRequest('booking-test-1');
api.recordBookingRequest('booking-test-1');
api.recordBookingRequest('booking-test-2');
assert.equal(context.window.dataLayer.length, 2, 'Each saved booking counted once');
assert.equal(context.window.dataLayer[0][2].send_to, api.BOOKING_REQUEST_DESTINATION);
assert.equal(context.window.dataLayer[0][2].value, 0, 'A request never reports revenue');
api.recordWhatsAppEnquiry(); api.recordWhatsAppEnquiry();
assert.equal(context.window.dataLayer.length, 3, 'Repeated WhatsApp clicks count once per session');
assert.equal(context.window.dataLayer[2][2].send_to, api.CONTACT_DESTINATION);
context.sessionStorage.getItem = () => { throw Error('Storage disabled'); };
context.window.gtag = () => { throw Error('Analytics blocked'); };
assert.doesNotThrow(() => api.recordBookingRequest('booking-test-3'));
console.log('Ads measurement: deduplication, distinct actions, zero lead revenue, and failure isolation passed');
