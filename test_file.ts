function minReorder(n: number, connections: number[][]): number {
  const graph: [number, number][][] = Array.from({ length: n }, () => []);

  for (const [a, b] of connections) {
    graph[a].push([b, 1]);
    graph[b].push([a, 0]);
  }

  const visited = new Set<number>();
  let flipped = 0;

  function dfs(city: number): void {
    visited.add(city);

    for (const [next, cost] of graph[city]) {
      if (!visited.has(next)) {
        flipped += cost;
        dfs(next);
      }
    }
  }

  dfs(0);
  return flipped;
}
