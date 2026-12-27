// Coordinates are in tile pitches. Each row is [left, top, length].
const layoutPool = (() => {
  const centered = widths => widths.map((n, y) => [(12 - n) / 2, y, n]);
  const shapes = [
    { name: '叠桥', motif: '两岸横开 · 中桥相接', layers: [centered([12,6,8,8,6,12]), [[1,.42,10],[4,1.60,4],[3,2.70,6],[2,4.55,8]], [[4.5,2.12,4]]] },
    { name: '回廊', motif: '四面合围 · 分路拆角', layers: [[[0,0,12],...[1,2,3,4].flatMap(y => [[0,y,3],[9,y,3]]),[0,5,12]], [[1,.45,10],[1,4.55,10],...[1.5,2.5,3.5].flatMap(y => [[.5,y,2],[9.5,y,2]])], [[.75,2,2],[9.25,3,2]]] },
    { name: '云阶', motif: '斜阶错落 · 逐段开路', layers: [[[0,0,8],[0,1,9],[0,2,10],[1,3,10],[2,4,9],[4,5,8]], [[.5,.42,5],[1.5,1.42,5],[3,2.42,5],[4.5,3.42,5],[6,4.42,5]], [[1,.8,1],[2.5,1.8,1],[4,2.8,1],[6,3.8,1],[8,4.8,1]]] },
    { name: '菱台', motif: '边缘平展 · 中心层叠', layers: [centered([4,8,12,12,8,4]),[4,6,8,6,4].map((n,y) => [(12-n)/2,y+.48,n]),[[4,1.95,4],[4,2.95,4]]] },
  ];
  function positions(shape) {
    return shape.layers.flatMap((rows,z) => rows.flatMap(([x,y,n]) => Array.from({length:n},(_,i) => ({x:x+i,y,z}))));
  }
  function blockers(points) {
    return points.map(a => points.flatMap((b,i) => b.z>a.z && Math.abs(a.x-b.x)<.985 && Math.abs(a.y-b.y)<.985 ? [i] : []));
  }
  function shuffle(list) {
    for(let i=list.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; }
    return list;
  }
  function drawLayouts() {
    let bag=[],last;
    return () => {
      if (!bag.length) {
        bag=shuffle([...shapes]);
        if (bag[0]===last) { const j=1+Math.floor(Math.random()*(bag.length-1)); [bag[0],bag[j]]=[bag[j],bag[0]]; }
      }
      return last=bag.shift();
    };
  }
  return {shapes,positions,blockers,shuffle,drawLayouts};
})();
if(typeof module!=='undefined') module.exports=layoutPool;
