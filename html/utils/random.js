export function RandInt(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

export function ChooseDistribution(ar) {
  const sum = ar.reduce((acc, x) => acc + x, 0);
  let rng = Math.random() * sum;
  let i = 0;
  while (i < ar.length) {
    rng -= ar[i];
    if (rng < 0) {
      return i;
    }
    i++;
  }
  return i - 1;
}
