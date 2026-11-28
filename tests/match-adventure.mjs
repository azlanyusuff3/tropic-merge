import assert from 'node:assert/strict';
import { LEVELS, ISLANDS, getLevel, levelCoverLayout, beginLevel, isLevelWon, starsFor, freshProgress, recordVictory, readProgress, totalStars, applyLevelMove, afterMove, objectiveStatus, lockedKeys, COVER_VERSION } from '../match/adventure.mjs';
import { createBoard } from '../match/engine.mjs';
assert.equal(LEVELS.length,100);assert.equal(ISLANDS.length,10);
const kinds=new Set();
for(let i=1;i<=100;i++){const l=getLevel(i);assert.equal(l.id,i);assert.equal(l.boss,i%10===0);assert.ok(l.moves>0);assert.ok(l.objectives.length>0);
 const lay=levelCoverLayout(l);assert.equal(Object.keys(lay).length,Object.values(l.covers).reduce((a,b)=>a+b,0),'covers placed '+i);
 for(const o of l.objectives)kinds.add(o.type+(o.cover?':'+o.cover:''));
 for(const o of l.objectives)if(o.type==='rescue')assert.equal(o.count,l.covers.cage,'rescue count = cages '+i);}
for(const k of ['collect','rescue','clear:ice','clear:mud','score','boss'])assert.ok(kinds.has(k),'objective type '+k);
// islands 2..10 each introduce something new
assert.ok(getLevel(11).tip&&getLevel(21).tip&&getLevel(51).tip);
// cage breaks only when cleared ON it; ice when next to it
const lvl=getLevel(23),board=createBoard();let run=beginLevel(23,board);
const cage=Object.entries(run.cover).find(([,v])=>v.t==='cage')[0],ice=Object.entries(run.cover).find(([,v])=>v.t==='ice')[0];
const at=k=>[Math.floor(k/8),k%8];
const fake=cells=>({swapped:board,stages:[{clear:cells,effects:[],created:[],afterFall:board}]});
const cr=at(+cage);const side=[cr[0],cr[1]===0?1:cr[1]-1];
let r2=applyLevelMove(lvl,run,fake([side]));if(+cage!==side[0]*8+side[1])assert.ok(r2.cover[cage],'cage needs a clear ON it');
r2=applyLevelMove(lvl,run,fake([cr]));assert.ok(!r2.cover[cage]);assert.equal(r2.rescued,1);
const ir=at(+ice);const nb=[ir[0],ir[1]===7?6:ir[1]+1];r2=applyLevelMove(lvl,run,fake([nb]));assert.ok(!r2.cover[ice],'ice melts next to a clear');
assert.ok(lockedKeys(run).has(+cage));
// boss strikes every 3 moves, every 2 when angry
const boss=getLevel(50);let br=beginLevel(50,board);
assert.equal(afterMove(boss,br,1).events.length,0);const hit=afterMove(boss,br,3);assert.equal(hit.events[0].type,'attack');assert.ok(Object.keys(hit.run.cover).length>=3);
br={...br,bossDamage:boss.bossHp/2};assert.equal(afterMove(boss,br,2).events[0]?.type,'attack');
// mud spreads when ignored
const mud=getLevel(52);let mr=beginLevel(52,board);const n0=Object.keys(mr.cover).length;
assert.equal(Object.keys(afterMove(mud,{...mr,mudCleared:0},1).run.cover).length,n0+1);
// winning
const won={...run,counts:Array(6).fill(99),rescued:99,cover:{}};assert.equal(isLevelWon(lvl,won,99999),true);assert.equal(isLevelWon(lvl,run),false);
assert.equal(objectiveStatus(boss,{...br,bossDamage:boss.bossHp}).every(o=>o.done),true);
let progress=freshProgress();progress=recordVictory(progress,getLevel(1),2000,5);
assert.equal(progress.unlocked,2);assert.equal(progress.stars[1],starsFor(getLevel(1),5));assert.equal(totalStars(progress),progress.stars[1]);
assert.equal(readProgress(progress).unlocked,2);assert.equal(readProgress({version:2,unlocked:999}).unlocked,100);
assert.equal(readProgress({version:2,unlocked:5,active:{level:3,frozen:[]}}).active,null,'old-format runs restart');
assert.equal(readProgress({version:2,unlocked:5,active:{level:3,cv:COVER_VERSION}}).active.level,3);
assert.equal(getLevel(100).bossHp>getLevel(10).bossHp,true);
console.log('Adventure v20: 100 levels, obstacles (ice/thick/mud/cage/fog), boss attacks, mixed goals, saves OK');
