import { createSeededRandom } from "./HulebuMountainGenerator";

type Row = [number, number, number]; // 左端、纵坐标、牌数，单位是一张牌的间距。
interface Shape { name: string; layers: Row[][] }
const centered = (widths: number[], dy = 0): Row[] => widths.map((n, y) => [(12 - n) / 2, y + dy, n]);
const sides = (ys: number[], left: number, right: number, n: number): Row[] =>
  ys.flatMap((y): Row[] => [[left, y, n], [right, y, n]]);

const shapes: Shape[] = [
  { name: "叠桥", layers: [centered([12,6,8,8,6,12]), [[1,.42,10],[4,1.60,4],[3,2.70,6],[2,4.55,8]], [[4.5,2.12,4]]] },
  { name: "回廊", layers: [[[0,0,12], ...sides([1,2,3,4],0,9,3), [0,5,12]], [[1,.45,10],[1,4.55,10], ...sides([1.5,2.5,3.5],.5,9.5,2)], [[.75,2,2],[9.25,3,2]]] },
  { name: "云阶", layers: [[[0,0,8],[0,1,9],[0,2,10],[1,3,10],[2,4,9],[4,5,8]], [[.5,.42,5],[1.5,1.42,5],[3,2.42,5],[4.5,3.42,5],[6,4.42,5]], [[1,.8,1],[2.5,1.8,1],[4,2.8,1],[6,3.8,1],[8,4.8,1]]] },
  { name: "菱台", layers: [centered([4,8,12,12,8,4]), centered([4,6,8,6,4],.48), [[4,1.95,4],[4,2.95,4]]] },
  { name: "双阙", layers: [[...sides([0,1,2,3,4],0,8,4),[0,5,12]], [...sides([.45,1.45,2.45,3.45],.5,8.5,3),[2,4.55,8]], [...sides([1.9],1,9,2)]] },
  { name: "折扇", layers: [centered([12,12,10,8,6,2]), [[.5,.45,3],[4.5,.45,3],[8.5,.45,3],[2,1.50,2],[5,1.50,2],[8,1.50,2],[3,2.55,2],[7,2.55,2],[4.5,3.60,3],[5,4.6,2]], [[2,1,2],[8,1,2],[5,4,2]]] },
  { name: "曲水", layers: [[[0,0,10],[8,1,4],[2,2,10],[0,3,4],[0,4,10],[8,5,4]], [[1,.25,8],[8.5,1.22,3],[2.5,2.28,8],[.5,3.25,3],[1,4.28,8],[8.5,5.25,3]], [[8.75,.75,2],[1.5,2.75,2],[8.5,4.75,2]]] },
  { name: "十字枢", layers: [centered([4,4,12,12,4,4]), centered([2,2,10,10,2],.45), [[4.5,2,3],[4.5,3,3]]] },
  { name: "分汀", layers: [[...sides([0,5],1,8,3),...sides([1,2,3,4],0,7,5)], [...sides([.5,3.5],1,8,3),...sides([1.5,2.5],.5,7.5,4)], [[1,2,3],[8,2,3]]] },
  { name: "雁阵", layers: [[[0,0,3],[9,0,3],[1,1,3],[8,1,3],[2,2,3],[7,2,3],[3,3,6],[4,4,4],[5,5,2]], [[.5,.45,3],[8.5,.45,3],[1.5,1.45,3],[7.5,1.45,3],[2.5,2.45,3],[6.5,2.45,3],[3.5,3.45,5],[4.5,4.45,3]], [[2,1.95,2],[8,1.95,2],[4.5,3.95,3]]] },
];

function drawBag(seed: number, round: number): Shape[] {
  const random = createSeededRandom(`stack:${seed}:${round}`);
  const bag = [...shapes];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function pickStackLayout(seed: number, step: number): Shape {
  const round = Math.floor(step / shapes.length);
  const bag = drawBag(seed, round);
  // 只交换前两款，所以上轮末款不依赖更早的轮次。
  if (round && bag[0] === drawBag(seed, round - 1)[shapes.length - 1]) {
    [bag[0], bag[1]] = [bag[1], bag[0]];
  }
  return bag[step % shapes.length];
}

export function stackPositions(shape: Shape, count: number) {
  const layers = [...shape.layers];
  const countRows = (rows: Row[]) => rows.reduce((sum, row) => sum + row[2], 0);
  let capacity = layers.reduce((n, rows) => n + countRows(rows), 0);
  // 大局往底下加托层，不横向挤进二十多列小牌。
  while (count > capacity * 1.12) {
    const offset = layers.length % 2 ? .16 : -.16;
    layers.unshift(shape.layers[0].map(([x,y,n]) => [x + offset, y + offset, n]));
    capacity += countRows(layers[0]);
  }
  const ratio = count / capacity;
  const runs = layers.flatMap((rows, layer) => rows.map(([x,y,n]) => ({ x,y,n,layer, size: Math.floor(n * ratio) })));
  const extra = count - runs.reduce((sum, r) => sum + r.size, 0);
  const byRemainder = [...runs].sort((a,b) => (b.n * ratio - b.size) - (a.n * ratio - a.size));
  for (let i = 0; i < extra; i++) byRemainder[i].size++;
  return runs.flatMap(r => Array.from({length: r.size}, (_, i) => ({
    x: ((r.x + r.n / 2) * ratio - r.size / 2 + i) * 33,
    y: r.y * 44,
    layer: r.layer,
  })));
}
