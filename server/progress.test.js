import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProgressTotals, isStarCollectorUnlocked } from './progress.js';
test('Star Collector uses saved progress when legacy totalStars is stale',()=>{const p={1:{stars:3,score:80},2:{stars:3,score:90},3:{stars:3,score:100},4:{stars:1,score:30}};assert.equal(calculateProgressTotals(p).totalStars,10);assert.equal(isStarCollectorUnlocked(p),true)});
test('replays use each level best stars without double counting',()=>{const p={1:{stars:2,score:50},2:{stars:3,score:70}};assert.equal(calculateProgressTotals(p).totalStars,5);p[1]={stars:3,score:60};assert.equal(calculateProgressTotals(p).totalStars,6);assert.equal(isStarCollectorUnlocked(p),false)});
test('empty and partial legacy progress totals safely',()=>{assert.deepEqual(calculateProgressTotals({}),{totalStars:0,totalScore:0});assert.deepEqual(calculateProgressTotals({1:{stars:2,score:40},2:{}}),{totalStars:2,totalScore:40})});
