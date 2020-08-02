export function GetDistance(obj1, obj2) {
  return Math.sqrt((obj1.x - obj2.x) * (obj1.x - obj2.x) + (obj1.y - obj2.y) * (obj1.y - obj2.y));
}

export function OffDistance(obj1, obj2, w1, h1, w2, h2) {
  const x1 = obj1.x + w1 / 2;
  const y1 = obj1.y + h1 / 2;
  const x2 = obj2.x + w2 / 2;
  const y2 = obj2.y + h2 / 2;
  return Math.sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
}
