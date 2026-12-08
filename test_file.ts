function findCircleNum(isConnected: number[][]): number {
  let provinces: number = 0;
  const set = new Set<number>();

  function helper(city: number) {
    for (let next = 0; next < isConnected.length; next++) {
      if (isConnected[city][next] === 1 && !set.has(next)) {
        set.add(next);
        helper(next);
      }
    }
  }

  for (let i = 0; i < isConnected.length; i++) {
    if (!set.has(i)) {
      provinces++;
      set.add(i);
      helper(i);
    }
  }

  return provinces;
}
