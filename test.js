// Run: node test.js
const assert = require('assert'); const A = require('./advice.js');
assert.strictEqual(A.band(30).label, 'Good');
assert.strictEqual(A.band(350).label, 'Very poor');
assert.strictEqual(A.band(900).label, 'Severe');
assert.strictEqual(A.cigarettes(44), 2);
assert.ok(A.pmFromAqi(300) > A.pmFromAqi(100));
const bad = A.buildPlan({ aqi: 380, children: true, asthma: true, cooking: 'wood', commute: 'bike' });
assert.strictEqual(bad.plan[0].level, 'high');
assert.ok(bad.plan.some((x) => x.area === 'Mask'));
assert.ok(bad.plan.some((x) => x.area === 'Health'));
const good = A.buildPlan({ aqi: 30, commute: 'transit' });
assert.ok(!good.plan.some((x) => x.area === 'Mask'));
assert.strictEqual(A.buildPlan({ aqi: -5 }).aqi, 0);
console.log('All tests passed');
