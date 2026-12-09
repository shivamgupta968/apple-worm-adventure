import test from 'node:test';
import assert from 'node:assert/strict';
import { createLevel } from './game-levels.js';
test('all 50 levels generate deterministic layouts with valid board dimensions and apple counts',()=>{for(let n=1;n<=50;n++){const a=createLevel(n,'one'),b=createLevel(n,'two');assert.equal(a.w,12);assert.equal(a.h,10);assert.equal(a.target,1+n%3);assert.equal(a.apples.length,a.target);assert.deepEqual(a.apples,b.apples);assert.deepEqual(a.walls,b.walls);assert.deepEqual(a.spikes,b.spikes);assert.deepEqual(a.portal,{x:10,y:8})}});
test('apples are unique and never overlap walls, spikes, portal or worm start',()=>{for(let n=1;n<=50;n++){const b=createLevel(n,'s'),keys=b.apples.map(p=>`${p.x},${p.y}`),blocked=new Set([...b.walls,...b.spikes,'10,8','1,1','0,1']);assert.equal(new Set(keys).size,keys.length);for(const key of keys)assert.equal(blocked.has(key),false,`level ${n}: ${key}`)}});
test('generated levels start with a clean playable session state',()=>{for(const n of [1,5,10,25,50]){const b=createLevel(n,'s');assert.ok(b.moveLimit>0);assert.equal(b.got,0);assert.equal(b.ended,false);assert.equal(b.moves,0)}});
