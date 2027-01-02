// The rules of the game (GAME.md §5), with no screen code. A Game holds one game's state: what is
// built, the money, who is served, and the turn. Places and supplies are indexes; amounts of supply
// are counted in yield levels.
//
// This is the simulation's engine in TypeScript. Its results are held to the simulation's by
// results.test.ts, so the order of the sums and the small allowances below are part of the rules.
import type { Board, Supply } from "./board";
import { NUMBERS, stepCost, TURNS } from "./numbers";
import { disruptions, routeCost, startingRoutes, type Pair } from "./seed";

/** Build a route between two places, or raise one game yield at one place by 1. */
export type Action =
  | { kind: "route"; from: number; to: number }
  | { kind: "step"; place: number; supply: Supply };

export type Purchase = { turn: number; action: Action };

/** Hand-made starts, for tests; a real game takes both from its seed. */
type Start = { startingRoutes?: Pair[]; disruptions?: number[][] };

/** An amount at or under this is rounding error: a place this near its need is fully served. */
const EPSILON = 1e-9;
/** Money is kept as a whole number of twentieths (R8), so no sum of it is a hair short of a price. */
const TWENTIETHS = 20;
const inTwentieths = (money: number) => Math.round(money * TWENTIETHS);
/** The distance between places that no route joins. */
const APART = 1e6;
/** One more than the longest distance along routes that sharing can take. */
const BUCKETS = 4096;
/** More places than any board has. */
const MOST_PLACES = 512;

const SUPPLY_INDEXES: readonly Supply[] = [0, 1, 2];

/** In one network, for one supply: who has some to spare and who is short, until the network changes. */
type Sides = {
  version: number;
  /** In code order. */
  surplus: Int32Array;
  surplusLeft: Float64Array;
  /** In the order of sharing's ties: more people, then the lower code. */
  short: Int32Array;
  shortBy: Float64Array;
  /** Everyone else, who has enough. */
  met: Int32Array;
  totalSurplus: number;
  totalShort: number;
  /** A distance that the surplus is likely to run out within. */
  reach: number;
};

// Working space for `shareOut`, kept between calls because par makes tens of thousands of them.
const bucketHead = new Int32Array(BUCKETS);
/** Room for every pair: at most half the places have a surplus and half are short. */
const bucketNext = new Int32Array((MOST_PLACES / 2) ** 2);
const surplus = new Int32Array(MOST_PLACES);
const surplusLeft = new Float64Array(MOST_PLACES);
const short = new Int32Array(MOST_PLACES);
const shortBy = new Float64Array(MOST_PLACES);
const toFrom = new Int32Array(MOST_PLACES);
const toTo = new Int32Array(MOST_PLACES);

export class Game {
  readonly startingRoutes: readonly Pair[];
  /** The places warned in each turn, at the turn's number. */
  readonly disruptions: readonly (readonly number[])[];
  /** The share served before turn 1, in percent. */
  readonly startingShare: number;
  /** What each place needs of each supply, at place × 3 + supply. */
  readonly need: Float64Array;

  /** 1 to 20 once the first turn has begun. */
  turn = 0;
  /** The share served at each End turn so far, in percent. */
  readonly shares: number[] = [];
  readonly purchases: Purchase[] = [];

  /** The money in hand and the next turn's income, in twentieths. */
  private held = inTwentieths(NUMBERS.startingMoney);
  private incoming = 0;
  /** Each place's game yields, at place × 3 + supply. */
  private readonly levels: Int32Array;
  private readonly neighbours: number[][];
  private readonly struck: Uint8Array;
  /** The shortest way between two places along working routes, in hexes. */
  private readonly along: Int32Array;
  /** Each place's network, named by one of its places. A struck place is alone in its own. */
  private readonly network: Int32Array;
  /** How much of each need is met, 0 to 1, at place × 3 + supply. */
  private readonly met: Float64Array;
  /** `met` as it would be, written by `shareOut`. */
  private readonly trial: Float64Array;
  /** The people served in each network. */
  private readonly servedIn: Float64Array;
  private readonly version: Int32Array;
  private lastVersion = 0;
  private readonly sidesOf: Sides[] = [];
  private readonly fullAtStart: boolean[];

  constructor(
    readonly board: Board,
    readonly seed: number,
    start: Start = {},
  ) {
    const { size, places, people, levels } = board;
    if (size > MOST_PLACES) throw new Error(`${size} places are too many`);
    this.levels = Int32Array.from(places.flatMap((p) => p.yields));
    this.need = Float64Array.from({ length: size * 3 }, (_, e) => {
      const place = places[Math.floor(e / 3)];
      return (place.people * NUMBERS.scarcity * levels[e % 3]) / people;
    });
    this.neighbours = places.map(() => []);
    this.struck = new Uint8Array(size);
    this.along = new Int32Array(size * size);
    this.network = new Int32Array(size);
    this.met = new Float64Array(size * 3);
    this.trial = new Float64Array(size * 3);
    this.servedIn = new Float64Array(size);
    this.version = new Int32Array(size);

    this.startingRoutes = start.startingRoutes ?? startingRoutes(board, seed);
    this.disruptions = start.disruptions ?? disruptions(board, seed);
    for (const [a, b] of this.startingRoutes) this.join(a, b);
    this.workOutAll();
    this.fullAtStart = places.map((_, i) => this.isFullyServed(i));
    this.startingShare = this.share();
  }

  /** What is in hand. */
  get money(): number {
    return this.held / TWENTIETHS;
  }

  /** What the next turn will bring on top of the fixed money. */
  get income(): number {
    return this.incoming / TWENTIETHS;
  }

  /** The part of a place's people who are served, 0 to 1: its scarcest supply's (rule 4). */
  served(place: number): number {
    if (this.struck[place]) return 0;
    const e = place * 3;
    return Math.min(this.met[e], this.met[e + 1], this.met[e + 2]);
  }

  isFullyServed(place: number): boolean {
    return (
      !this.struck[place] &&
      SUPPLY_INDEXES.every((k) => this.met[place * 3 + k] > 1 - EPSILON)
    );
  }

  /** The share of the board's people who are served now, in percent. */
  share(): number {
    const { places, people } = this.board;
    let served = 0;
    for (let i = 0; i < places.length; i++)
      served += places[i].people * this.served(i);
    return (100 * served) / people;
  }

  /** The average of the shares recorded so far (rule 9). */
  score(): number {
    return this.shares.reduce((a, b) => a + b, 0) / this.shares.length;
  }

  isStruck(place: number): boolean {
    return this.struck[place] === 1;
  }

  /** How much of a place's need of a supply is met, 0 to 1; 0 while it is struck. */
  needMet(place: number, supply: Supply): number {
    return this.met[place * 3 + supply];
  }

  /** A place's game yield of a supply. */
  level(place: number, supply: Supply): number {
    return this.levels[place * 3 + supply];
  }

  /** The supplies as scarce as its scarcest, which its served level is; none if it is fully served or struck. */
  holdsBack(place: number): Supply[] {
    if (this.struck[place] || this.isFullyServed(place)) return [];
    const least = this.served(place);
    return SUPPLY_INDEXES.filter(
      (k) => this.needMet(place, k) <= least + EPSILON,
    );
  }

  /** Every built route, the lower end first, in the order of their ends. */
  routes(): Pair[] {
    return this.neighbours.flatMap((ends, a) =>
      ends
        .filter((b) => b > a)
        .sort((x, y) => x - y)
        .map((b): Pair => [a, b]),
    );
  }

  /** What an action costs; Infinity for a game yield already at 10. */
  cost(action: Action): number {
    return action.kind === "route"
      ? routeCost(this.board, action.from, action.to)
      : stepCost(this.levels[action.place * 3 + action.supply]);
  }

  /** How many more people would be served at this End turn. Less than 0 if the action takes supply away. */
  gain(action: Action): number {
    return action.kind === "route"
      ? this.routeGain(action.from, action.to)
      : this.stepGain(action.place, action.supply);
  }

  /** Changes whenever the network that a place is in does, so a gain worked out before can be kept. */
  networkVersion(place: number): number {
    return this.version[this.network[place]];
  }

  /** Pays for an action and carries it out. */
  buy(action: Action): void {
    const cost = this.cost(action);
    if (cost === Infinity) throw new Error("the game yield is already at 10");
    if (cost > this.money) throw new Error("not enough money");
    if (action.kind === "route") this.build(action.from, action.to);
    else this.raise(action.place, action.supply);
    this.held -= inTwentieths(cost);
    this.purchases.push({ turn: this.turn, action });
  }

  /** A copy to try things on. What is done to it leaves this game as it is. */
  copy(): Game {
    // The money and the other plain values come with `this`; each list the game changes is its own.
    return Object.assign(Object.create(Game.prototype) as Game, this, {
      shares: [...this.shares],
      purchases: [...this.purchases],
      levels: this.levels.slice(),
      neighbours: this.neighbours.map((ends) => [...ends]),
      struck: this.struck.slice(),
      along: this.along.slice(),
      network: this.network.slice(),
      met: this.met.slice(),
      trial: this.trial.slice(),
      servedIn: this.servedIn.slice(),
      version: this.version.slice(),
      sidesOf: [...this.sidesOf],
    }) as Game;
  }

  /** Rule 7, steps 1 and 2: disruptions end and strike, and money arrives. */
  beginTurn(): void {
    const turn = ++this.turn;
    const struck = new Uint8Array(this.board.size);
    for (const warnedIn of [turn - 1, turn - 2])
      for (const place of this.disruptions[warnedIn] ?? []) struck[place] = 1;
    if (struck.some((now, i) => now !== this.struck[i])) {
      this.struck.set(struck);
      this.workOutAll();
    }
    this.held += inTwentieths(NUMBERS.fixedMoney) + this.incoming;
  }

  /** Rule 7, step 4: the share is recorded, and with it what the newly served places will pay. */
  endTurn(): void {
    this.shares.push(this.share());
    let gold = 0;
    this.board.places.forEach((place, i) => {
      if (!this.fullAtStart[i] && this.isFullyServed(i)) gold += place.gold;
    });
    this.incoming = gold * inTwentieths(NUMBERS.incomePerGold);
  }

  /** Plays the turns that are left, with `player` spending each turn's money. */
  play(player: (game: Game) => void): this {
    while (this.turn < TURNS) {
      this.beginTurn();
      player(this);
      this.endTurn();
    }
    return this;
  }

  private join(a: number, b: number): void {
    this.neighbours[a].push(b);
    this.neighbours[b].push(a);
  }

  private build(from: number, to: number): void {
    if (from === to || this.neighbours[from].includes(to))
      throw new Error("there is already a route");
    this.join(from, to);
    if (this.struck[from] || this.struck[to]) return;
    const { along, network, board } = this;
    const { size } = board;
    const length = board.distance[from * size + to];
    if (length >= along[from * size + to]) return;
    const a = network[from];
    const b = network[to];
    const viaFrom = along.slice(from * size, from * size + size);
    const viaTo = along.slice(to * size, to * size + size);
    for (let i = 0; i < size; i++) {
      if (network[i] !== a && network[i] !== b) continue;
      const throughFrom = viaFrom[i] + length;
      const throughTo = viaTo[i] + length;
      for (let j = 0, e = i * size; j < size; j++, e++)
        along[e] = Math.min(
          along[e],
          throughFrom + viaTo[j],
          throughTo + viaFrom[j],
        );
    }
    if (a !== b)
      for (let i = 0; i < size; i++) if (network[i] === b) network[i] = a;
    this.workOut(a);
  }

  private raise(place: number, supply: Supply): void {
    this.levels[place * 3 + supply]++;
    if (!this.struck[place]) this.workOut(this.network[place]);
  }

  /** Distances, networks and who is served, from nothing: at the start and when the struck places change. */
  private workOutAll(): void {
    const { along, network, neighbours, struck, board } = this;
    const { size, distance } = board;
    along.fill(APART);
    network.fill(-1);
    const queue: number[] = [];
    const queued = new Uint8Array(size);
    for (let s = 0; s < size; s++) {
      along[s * size + s] = 0;
      const first = network[s] < 0;
      if (first) network[s] = s;
      if (struck[s]) continue;
      queue.length = 0;
      queue.push(s);
      for (let head = 0; head < queue.length; head++) {
        const at = queue[head];
        queued[at] = 0;
        for (const next of neighbours[at]) {
          if (struck[next]) continue;
          const way = along[s * size + at] + distance[at * size + next];
          if (way >= along[s * size + next]) continue;
          along[s * size + next] = way;
          if (first) network[next] = s;
          if (!queued[next]) {
            queued[next] = 1;
            queue.push(next);
          }
        }
      }
    }
    for (let i = 0; i < size; i++) if (network[i] === i) this.workOut(i);
  }

  /** Who is served in one network, after a change to it. */
  private workOut(net: number): void {
    this.version[net] = ++this.lastVersion;
    const { network, met, trial } = this;
    if (this.struck[net]) {
      met.fill(0, net * 3, net * 3 + 3);
      this.servedIn[net] = 0;
      return;
    }
    for (const k of SUPPLY_INDEXES) this.shareOut(k, net, net, -1, -1, 0, -1);
    for (let i = 0; i < network.length; i++)
      if (network[i] === net)
        for (let e = i * 3; e < i * 3 + 3; e++) met[e] = trial[e];
    this.servedIn[net] = this.countServed(net, net, trial, trial, trial);
  }

  /** The people served in two networks, with each supply's met needs read from its own list. */
  private countServed(
    netA: number,
    netB: number,
    food: Float64Array,
    production: Float64Array,
    science: Float64Array,
  ): number {
    const { network, board } = this;
    let served = 0;
    for (let i = 0; i < network.length; i++) {
      if (network[i] !== netA && network[i] !== netB) continue;
      const e = i * 3;
      served +=
        board.places[i].people *
        Math.min(food[e], production[e + 1], science[e + 2]);
    }
    return served;
  }

  private routeGain(from: number, to: number): number {
    if (this.struck[from] || this.struck[to]) return 0;
    const { network, servedIn, trial, board } = this;
    const length = board.distance[from * board.size + to];
    if (length >= this.along[from * board.size + to]) return 0;
    const a = network[from];
    const b = network[to];
    for (const k of SUPPLY_INDEXES)
      this.shareOut(k, a, b, from, to, length, -1);
    return (
      this.countServed(a, b, trial, trial, trial) -
      servedIn[a] -
      (a === b ? 0 : servedIn[b])
    );
  }

  private stepGain(place: number, supply: Supply): number {
    if (this.struck[place]) return 0;
    const { met, trial } = this;
    const net = this.network[place];
    this.shareOut(supply, net, net, -1, -1, 0, place);
    const list = (k: Supply) => (k === supply ? trial : met);
    return (
      this.countServed(net, net, list(0), list(1), list(2)) - this.servedIn[net]
    );
  }

  private sides(supply: Supply, net: number): Sides {
    const key = net * 3 + supply;
    const kept = this.sidesOf[key];
    if (kept && kept.version === this.version[net]) return kept;
    const { network, levels, need, board } = this;
    const surplus: number[] = [];
    const short: number[] = [];
    const met: number[] = [];
    const spare = (i: number) => levels[i * 3 + supply] - need[i * 3 + supply];
    for (let i = 0; i < board.size; i++)
      if (network[i] === net && spare(i) > EPSILON) surplus.push(i);
    for (const i of board.byPeople)
      if (network[i] === net) (-spare(i) > EPSILON ? short : met).push(i);
    const surplusLeft = Float64Array.from(surplus, spare);
    const shortBy = Float64Array.from(short, (i) => -spare(i));
    return (this.sidesOf[key] = {
      version: this.version[net],
      surplus: Int32Array.from(surplus),
      surplusLeft,
      short: Int32Array.from(short),
      shortBy,
      met: Int32Array.from(met),
      totalSurplus: surplusLeft.reduce((a, b) => a + b, 0),
      totalShort: shortBy.reduce((a, b) => a + b, 0),
      reach: BUCKETS,
    });
  }

  /**
   * Rule 3 for one supply over the networks `netA` and `netB` (the same one twice for one network).
   * With `from` 0 or more, as if a route `length` hexes long joined `from` and `to`; with `raised` 0
   * or more, as if that place supplied one level more. Writes how much of each need is met to `trial`.
   */
  private shareOut(
    supply: Supply,
    netA: number,
    netB: number,
    from: number,
    to: number,
    length: number,
    raised: number,
  ): void {
    const { need, trial, along, board } = this;
    const { size, rank } = board;
    const a = this.sides(supply, netA);
    const b = netB === netA ? null : this.sides(supply, netB);
    for (const i of a.met) trial[i * 3 + supply] = 1;
    if (b) for (const i of b.met) trial[i * 3 + supply] = 1;

    let totalSurplus = a.totalSurplus + (b ? b.totalSurplus : 0);
    let totalShort = a.totalShort + (b ? b.totalShort : 0);
    // Both networks' places with a surplus, in code order, and those short, in tie order.
    let surplusCount = 0;
    for (let i = 0, j = 0; ;) {
      const left = i < a.surplus.length;
      const right = b !== null && j < b.surplus.length;
      if (!left && !right) break;
      if (left && (!right || a.surplus[i] < b.surplus[j])) {
        surplus[surplusCount] = a.surplus[i];
        surplusLeft[surplusCount++] = a.surplusLeft[i++];
      } else if (b) {
        surplus[surplusCount] = b.surplus[j];
        surplusLeft[surplusCount++] = b.surplusLeft[j++];
      }
    }
    let shortCount = 0;
    for (let i = 0, j = 0; ;) {
      const left = i < a.short.length;
      const right = b !== null && j < b.short.length;
      if (!left && !right) break;
      if (left && (!right || rank[a.short[i]] < rank[b.short[j]])) {
        short[shortCount] = a.short[i];
        shortBy[shortCount++] = a.shortBy[i++];
      } else if (b) {
        short[shortCount] = b.short[j];
        shortBy[shortCount++] = b.shortBy[j++];
      }
    }

    if (raised >= 0) {
      // The extra level first meets the place's own shortfall, and what is over adds to its surplus.
      const e = raised * 3 + supply;
      const spare = this.levels[e] + 1 - need[e];
      const at = short.subarray(0, shortCount).indexOf(raised);
      if (at >= 0) {
        if (spare < -EPSILON) {
          totalShort -= 1;
          shortBy[at] = -spare;
        } else {
          totalShort -= shortBy[at];
          short.copyWithin(at, at + 1, shortCount);
          shortBy.copyWithin(at, at + 1, shortCount);
          shortCount--;
          trial[e] = 1;
        }
      }
      if (spare > EPSILON) {
        let s = 0;
        while (s < surplusCount && surplus[s] < raised) s++;
        if (s < surplusCount && surplus[s] === raised) {
          totalSurplus += spare - surplusLeft[s];
        } else {
          surplus.copyWithin(s + 1, s, surplusCount);
          surplusLeft.copyWithin(s + 1, s, surplusCount);
          surplusCount++;
          totalSurplus += spare;
        }
        surplus[s] = raised;
        surplusLeft[s] = spare;
      }
    }

    if (shortCount === 0) return;
    if (totalSurplus >= totalShort + 1e-7) {
      for (let j = 0; j < shortCount; j++) trial[short[j] * 3 + supply] = 1;
      return;
    }
    if (surplusCount > 0) {
      // Every pair of a place short and a place with a surplus goes into a bucket by its distance, and
      // the buckets are emptied from the nearest. The surplus tends to run out about as far away as
      // last time (`reach`), so only nearer pairs are taken at first, and the rest if any is left.
      const joining = from >= 0;
      if (joining)
        for (let s = 0; s < surplusCount; s++) {
          toFrom[s] = along[from * size + surplus[s]];
          toTo[s] = along[to * size + surplus[s]];
        }
      let left = totalSurplus;
      let nearest = 0;
      let reach = a.reach;
      for (;;) {
        bucketHead.fill(-1, nearest, reach);
        let low = BUCKETS;
        let high = -1;
        let more = false;
        // Filled from the back, so that each bucket is read in the order of the ties.
        for (let j = shortCount - 1; j >= 0; j--) {
          if (shortBy[j] <= EPSILON) continue;
          const row = short[j] * size;
          const viaFrom = joining ? along[row + from] + length : APART;
          const viaTo = joining ? along[row + to] + length : APART;
          for (let s = surplusCount - 1; s >= 0; s--) {
            let way = along[row + surplus[s]];
            if (joining) {
              if (viaFrom + toTo[s] < way) way = viaFrom + toTo[s];
              if (viaTo + toFrom[s] < way) way = viaTo + toFrom[s];
            }
            if (way >= reach) {
              more = true;
              continue;
            }
            if (way < nearest) continue;
            if (way > high) high = way;
            if (way < low) low = way;
            const pair = j * surplusCount + s;
            bucketNext[pair] = bucketHead[way];
            bucketHead[way] = pair;
          }
        }
        let ranOutAt = -1;
        for (let way = low; way <= high && ranOutAt < 0; way++)
          for (let pair = bucketHead[way]; pair >= 0; pair = bucketNext[pair]) {
            const j = Math.floor(pair / surplusCount);
            const s = pair - j * surplusCount;
            if (surplusLeft[s] <= EPSILON || shortBy[j] <= EPSILON) continue;
            const moved = Math.min(surplusLeft[s], shortBy[j]);
            surplusLeft[s] -= moved;
            shortBy[j] -= moved;
            left -= moved;
            if (left <= EPSILON) {
              ranOutAt = way;
              break;
            }
          }
        if (ranOutAt >= 0) {
          if (!joining && raised < 0 && !b)
            a.reach = Math.min(BUCKETS, ranOutAt + 4);
          break;
        }
        if (!more) break;
        if (reach === BUCKETS) throw new Error("a distance is too long");
        nearest = reach;
        reach = BUCKETS;
      }
    }
    for (let j = 0; j < shortCount; j++) {
      const e = short[j] * 3 + supply;
      trial[e] = shortBy[j] <= EPSILON ? 1 : 1 - shortBy[j] / need[e];
    }
  }
}
