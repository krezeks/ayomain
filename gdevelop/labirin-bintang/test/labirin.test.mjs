import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let engine;
try {
  const sandbox = { Math, console };
  sandbox.globalThis = sandbox;
  const source = fs.readFileSync(path.join(root, "src/labirin.js"), "utf8");
  vm.runInNewContext(source, sandbox, { filename: "src/labirin.js" });
  engine = sandbox.LabirinBintang;
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

function getEngine() {
  assert.ok(engine, "src/labirin.js must expose the LabirinBintang game engine");
  return engine;
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function findPath(maze, from, to) {
  const key = ({ x, y }) => `${x},${y}`;
  const queue = [from];
  const previous = new Map([[key(from), null]]);
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    if (current.x === to.x && current.y === to.y) break;
    for (const [dx, dy] of steps) {
      const next = { x: current.x + dx, y: current.y + dy };
      if (next.y < 0 || next.y >= maze.length || next.x < 0 || next.x >= maze.length) continue;
      if (maze[next.y][next.x] || previous.has(key(next))) continue;
      previous.set(key(next), current);
      queue.push(next);
    }
  }
  const route = [];
  let current = to;
  while (previous.has(key(current)) && previous.get(key(current))) {
    route.push(current);
    current = previous.get(key(current));
  }
  assert.equal(current.x, from.x, `no path from ${key(from)} to ${key(to)}`);
  assert.equal(current.y, from.y, `no path from ${key(from)} to ${key(to)}`);
  return route.reverse();
}

test("generated maze keeps boundary walls and connects every walkable tile", () => {
  const { createMaze } = getEngine();
  const size = 15;
  const maze = createMaze(size, seededRandom(41));
  assert.equal(maze.length, size);
  assert.ok(maze.every((row) => row.length === size));
  assert.ok(maze[0].every(Boolean));
  assert.ok(maze[size - 1].every(Boolean));
  assert.ok(maze.every((row) => row[0] && row[size - 1]));
  assert.equal(maze[1][1], false);
  assert.equal(maze[size - 2][size - 2], false);

  const reachable = new Set(["1,1"]);
  const queue = [{ x: 1, y: 1 }];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const { x, y } = queue[cursor];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;
      if (ny < 0 || ny >= size || nx < 0 || nx >= size || maze[ny][nx] || reachable.has(key)) continue;
      reachable.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  const openTiles = maze.flat().filter((wall) => !wall).length;
  assert.equal(reachable.size, openTiles);
});

test("new game places three distinct stars away from the player and exit", () => {
  const game = getEngine().createGame(seededRandom(27));
  assert.equal(game.treasures.length, 3);
  assert.equal(new Set(game.treasures.map(({ x, y }) => `${x},${y}`)).size, 3);
  assert.ok(game.treasures.every(({ x, y }) => !game.maze[y][x]));
  assert.ok(game.treasures.every(({ x, y }) => !(x === 1 && y === 1)));
  assert.ok(game.treasures.every(({ x, y }) => !(x === 13 && y === 13)));
  assert.deepEqual({ x: game.player.x, y: game.player.y }, { x: 1, y: 1 });
});

test("wall and boundary moves do not change position or step count", () => {
  const { createGame, move } = getEngine();
  const game = createGame(seededRandom(3));
  const before = { ...game.player };
  const result = move(game, -1, 0);
  assert.equal(result.moved, false);
  assert.equal(game.steps, 0);
  assert.deepEqual({ x: game.player.x, y: game.player.y }, before);
});

test("collecting all stars unlocks the exit and completes the game", () => {
  const { createGame, move, collectedCount } = getEngine();
  const game = createGame(seededRandom(15));
  for (const treasure of game.treasures) {
    for (const point of findPath(game.maze, game.player, treasure)) move(game, point.x - game.player.x, point.y - game.player.y);
  }
  assert.equal(collectedCount(game), 3);
  for (const point of findPath(game.maze, game.player, { x: 13, y: 13 })) {
    move(game, point.x - game.player.x, point.y - game.player.y);
  }
  assert.equal(game.finished, true);
});

test("step-based medal thresholds match the original game", () => {
  const { scoreForSteps } = getEngine();
  assert.equal(scoreForSteps(45), 3);
  assert.equal(scoreForSteps(46), 2);
  assert.equal(scoreForSteps(65), 2);
  assert.equal(scoreForSteps(66), 1);
});
