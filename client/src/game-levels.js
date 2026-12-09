export function createLevel(n, sid) {
  const w=12,h=10;let seed=n*29;
  const rand=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  const walls=[];
  for(let i=0;i<Math.min(7,2+n%6);i++){const x=2+Math.floor(rand()*8),y=1+Math.floor(rand()*8),key=`${x},${y}`;if(!(x<4&&y<5)&&!walls.includes(key)&&key!=='10,8')walls.push(key)}
  const target=1+n%3,spikes=n%3===0?['8,7']:[];
  const occupied=new Set([...walls,...spikes,'10,8','1,1','0,1']),candidates=[];
  for(let y=1;y<=8;y++)for(let x=5;x<=10;x++){const key=`${x},${y}`;if(!occupied.has(key))candidates.push({x,y})}
  const apples=[];
  for(let i=0;i<target;i++){if(!candidates.length)throw Error('Unable to generate a valid level');const index=Math.floor(rand()*candidates.length),cell=candidates.splice(index,1)[0];apples.push({...cell,type:i===target-1&&n%5===0?'gold':'normal'})}
  return{sid,w,h,worm:[{x:1,y:1},{x:0,y:1}],direction:'right',apples,portal:{x:10,y:8},walls,spikes,moves:0,moveLimit:target*12+16,score:0,target,got:0,history:[],undo:[],hint:null,extraMoves:0,revived:false,ended:false};
}

export function findHintPath(game) {
  const { w, h, worm, walls, spikes, apples, portal } = game;
  const head = worm[0];
  const blocked = new Set([...(walls || []), ...(spikes || [])]);
  for (const part of (worm || []).slice(1, -1)) blocked.add(`${part.x},${part.y}`);
  const directions = [
    { name: 'up', dx: 0, dy: -1 }, { name: 'down', dx: 0, dy: 1 },
    { name: 'left', dx: -1, dy: 0 }, { name: 'right', dx: 1, dy: 0 }
  ];
  const targets = (apples || []).map(a => ({ ...a, type: 'apple' }));
  if (!targets.length) targets.push({ ...portal, type: 'portal' });
  const queue = [{ x: head.x, y: head.y, first: null, distance: 0 }];
  const visited = new Set([`${head.x},${head.y}`]);
  for (let index = 0; index < queue.length; index++) {
    const current = queue[index];
    for (const direction of directions) {
      const x = current.x + direction.dx, y = current.y + direction.dy;
      const key = `${x},${y}`;
      if (x < 0 || y < 0 || x >= w || y >= h || blocked.has(key) || visited.has(key)) continue;
      const first = current.first || direction.name;
      const distance = current.distance + 1;
      const target = targets.find(t => t.x === x && t.y === y);
      if (target) return { direction: first, distance, target };
      visited.add(key);
      queue.push({ x, y, first, distance });
    }
  }
  return null;
}

export function findSolvableRoute(game, maxStates = 250000) {
  const apples = game.apples || [];
  const fullMask = (1 << apples.length) - 1;
  const dirs = [
    { name: 'up', dx: 0, dy: -1 }, { name: 'down', dx: 0, dy: 1 },
    { name: 'left', dx: -1, dy: 0 }, { name: 'right', dx: 1, dy: 0 }
  ];
  const blocked = new Set([...(game.walls || []), ...(game.spikes || [])]);
  const start = { worm: game.worm.map(p => ({...p})), mask: 0, path: '' };
  const keyOf = (worm, mask) => worm.map(p => p.x + ',' + p.y).join(';') + '|' + mask;
  const queue = [start], visited = new Set([keyOf(start.worm, 0)]);
  for (let cursor = 0; cursor < queue.length && visited.size <= maxStates; cursor++) {
    const state = queue[cursor], head = state.worm[0];
    if (state.mask === fullMask && head.x === game.portal.x && head.y === game.portal.y) {
      return { directions: state.path, moves: state.path.length, explored: visited.size };
    }
    if (state.path.length >= game.moveLimit) continue;
    for (const d of dirs) {
      const next = { x: head.x + d.dx, y: head.y + d.dy };
      const cell = next.x + ',' + next.y;
      if (next.x < 0 || next.y < 0 || next.x >= game.w || next.y >= game.h ||
          blocked.has(cell) || state.worm.slice(0, -1).some(p => p.x === next.x && p.y === next.y)) continue;
      const appleIndex = apples.findIndex((a, i) => !(state.mask & (1 << i)) && a.x === next.x && a.y === next.y);
      const mask = appleIndex < 0 ? state.mask : state.mask | (1 << appleIndex);
      const worm = [next, ...state.worm];
      if (appleIndex < 0) worm.pop();
      const key = keyOf(worm, mask);
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push({ worm, mask, path: [...state.path, d.name] });
    }
  }
  return null;
}
