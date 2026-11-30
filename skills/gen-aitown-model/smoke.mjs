import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import * as model from './wind-court-sample.js';

assert.deepEqual(Object.keys(model).sort(), ['AITOWN', 'META', 'createModel', 'liveModels', 'selfCheck']);
const { AITOWN, META, createModel, liveModels, selfCheck } = model;
assert.equal(AITOWN.spec, 'aitown-model/1');
assert.equal(META.id, 'wind-court-sample');
assert.deepEqual(META.events, { 'click-motion': null });
assert.equal(liveModels(), 0);

const host = new THREE.Group();
const a = createModel();
const b = createModel();
const survivingLamp = b.object.getObjectByName('marker-lamp');
const lampA = a.object.getObjectByName('marker-lamp');
const sharedGeometry = lampA.geometry;
const sharedMaterial = a.object.getObjectByName('wind-mast').material;
assert.notEqual(a.object, b.object);
assert.notEqual(lampA.material, survivingLamp.material);
assert.equal(sharedGeometry, survivingLamp.geometry);
assert.equal(sharedMaterial, b.object.getObjectByName('wind-mast').material);
assert.equal(liveModels(), 2);
const disposed = { ownLamp: 0, sharedGeometry: 0, sharedMaterial: 0 };
lampA.material.addEventListener('dispose', () => { disposed.ownLamp++; });
sharedGeometry.addEventListener('dispose', () => { disposed.sharedGeometry++; });
sharedMaterial.addEventListener('dispose', () => { disposed.sharedMaterial++; });

assert.ok(a.object instanceof THREE.Group);
assert.equal(a.object.name, META.id);
assert.equal(a.cycleSeconds, a.sequence.duration);
assert.ok(a.cycleSeconds >= 20 && a.cycleSeconds <= 40);
assert.equal(a.referenceSeconds, META.referenceSeconds);
assert.equal(a.referenceSeconds, a.time);
assert.deepEqual(a.anchors.entrance.toArray(), META.entrances[0].at);
assert.ok(a.focus[a.sequence.stages[0].focusActor].every(Number.isFinite));
assert.equal(typeof Object.getOwnPropertyDescriptor(a, 'time').set, 'undefined');
assert.equal(a.actions, undefined);

// The official checker expects metre-space placement. Call it before adding a host transform.
const check = selfCheck(a);
assert.ok(check.ok, JSON.stringify(check));
assert.equal(liveModels(), 2);
assert.ok(Number.isInteger(META.budgetEstimate.triangles) && META.budgetEstimate.triangles >= check.triangles);
assert.ok(Number.isInteger(META.budgetEstimate.draws) && META.budgetEstimate.draws >= check.draws);
assert.throws(() => selfCheck(a, { step: 0 }), RangeError);
const rotor = a.object.getObjectByName('wind-rotor');
delete rotor.userData.moving;
assert.ok(selfCheck(a, { step: 0.7 }).issues.some(issue => issue.includes('userData.moving')));
const animatedSeek = a.seek;
a.seek = () => {};
try {
  const staticCheck = selfCheck(a, { step: 0.7 });
  assert.ok(staticCheck.ok, JSON.stringify(staticCheck));
  assert.equal(staticCheck.envelope, null);
} finally {
  a.seek = animatedSeek;
  rotor.userData.moving = true;
}

const pose = (instance, seconds) => {
  instance.seek(seconds);
  instance.object.updateMatrixWorld(true);
  return instance.object.getObjectByName('wind-blade').matrixWorld.toArray();
};
const t = a.cycleSeconds * 0.37;
const original = pose(a, t);
assert.notDeepEqual(pose(a, a.cycleSeconds * 0.91), original);
pose(a, a.cycleSeconds * 0.05);
assert.deepEqual(pose(a, t), original);
assert.equal(b.time, b.referenceSeconds);
assert.deepEqual(pose(a, -1), pose(a, 0));
assert.deepEqual(pose(a, a.cycleSeconds + 1), pose(a, 0));
pose(a, a.cycleSeconds + 1);
assert.equal(a.time, a.cycleSeconds);

a.setNight(true);
assert.equal(lampA.material.emissiveIntensity, AITOWN.material.glow.mid);
assert.equal(survivingLamp.material.emissiveIntensity, 0);
b.setNight(0.5);
a.setNight(false);
assert.equal(lampA.material.emissiveIntensity, 0);
assert.equal(survivingLamp.material.emissiveIntensity, AITOWN.material.glow.mid * 0.5);

host.add(a.object, b.object);
a.dispose();
a.dispose();
assert.equal(a.object.parent, null);
assert.deepEqual(host.children, [b.object]);
assert.equal(liveModels(), 1);
assert.deepEqual(disposed, { ownLamp: 1, sharedGeometry: 0, sharedMaterial: 0 });
assert.equal(survivingLamp.material.emissiveIntensity, AITOWN.material.glow.mid * 0.5);
b.dispose();
b.dispose();
assert.equal(host.children.length, 0);
assert.equal(liveModels(), 0);
assert.deepEqual(disposed, { ownLamp: 1, sharedGeometry: 1, sharedMaterial: 1 });

const reloaded = createModel();
assert.notEqual(reloaded.object.getObjectByName('marker-lamp').geometry, sharedGeometry);
assert.equal(reloaded.object.getObjectByName('marker-lamp').material.emissiveIntensity, 0);
reloaded.dispose();
assert.equal(liveModels(), 0);

const { version: three } = JSON.parse(readFileSync(new URL('./node_modules/three/package.json', import.meta.url), 'utf8'));
console.log(JSON.stringify({
  ok: true, node: process.version, three, revision: THREE.REVISION,
  selfCheck: check, publishedBudgetEstimate: META.budgetEstimate,
  exercised: ['exports and return shape', 'two simultaneous instances', 'seek jumps and reverse replay',
    'range clamping and loop closure', 'night isolation', 'mounted double disposal',
    'last-owner shared release', 'recreate after full release', 'static and unmarked motion checks'],
  liveModels: liveModels(),
}, null, 2));
