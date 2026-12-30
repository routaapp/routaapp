// Imita lo que las pantallas usan de Supabase, con los datos de db.ts
import { db } from "./db";
import { MOCK_COOKIE } from "./flag";

type Row = Record<string, any>;

const USERS: Record<string, Row> = {
  turista: { id: "user-turista", email: "turista@ejemplo.com", user_metadata: { full_name: "Ana Turista", role: "traveler", country: "República Dominicana", avatar_url: "/avatar-ana.svg" } },
  agencia: { id: "user-agencia", email: "agencia@ejemplo.com", user_metadata: { full_name: "Samaná Tours", role: "provider" } },
};

const photoKey = (id: string) => `routa_foto_${id}`;

export const mockUser = (who?: string) => {
  const user = USERS[who ?? ""];
  if (!user) return null;
  const photo = typeof window === "undefined" ? null : localStorage.getItem(photoKey(user.id));
  return { ...user, user_metadata: { ...user.user_metadata, ...(photo && { avatar_url: photo }) } };
};

const RELATIONS: [string, string, string][] = [
  ["provider_id", "providers", "providers"],
  ["experience_id", "experiences", "experiences"],
  ["departure_id", "departures", "departures"],
];

const withRelations = (row: Row) => {
  const out = { ...row };
  for (const [key, name, table] of RELATIONS) {
    if (row[key]) out[name] = db[table].find((r) => r.id === row[key]) ?? null;
  }
  return out;
};

const compare: Record<string, (a: any, b: any) => boolean> = {
  eq: (a, b) => String(a) === String(b), neq: (a, b) => String(a) !== String(b),
  gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b,
};

class Query {
  private filters: ((r: Row) => boolean)[] = [];
  private sort: [string, boolean] | null = null;
  private slice: [number, number] | null = null;
  private one = false;
  private head = false;
  private action: "select" | "insert" | "update" | "delete" = "select";
  private payload: Row = {};
  constructor(private table: string) {}

  private add(op: string, col: string, val: any) {
    this.filters.push((r) => compare[op](r[col], val));
    return this;
  }
  select(_columns?: string, opts?: { head?: boolean }) { this.head = Boolean(opts?.head); return this; }
  eq(c: string, v: any) { return this.add("eq", c, v); }
  neq(c: string, v: any) { return this.add("neq", c, v); }
  gt(c: string, v: any) { return this.add("gt", c, v); }
  gte(c: string, v: any) { return this.add("gte", c, v); }
  lt(c: string, v: any) { return this.add("lt", c, v); }
  lte(c: string, v: any) { return this.add("lte", c, v); }
  in(c: string, v: any[]) { this.filters.push((r) => v.includes(r[c])); return this; }
  ilike(c: string, v: string) {
    const needle = v.replace(/%/g, "").toLowerCase();
    this.filters.push((r) => String(r[c]).toLowerCase().includes(needle));
    return this;
  }
  or(expr: string) {
    const parts = expr.split(",").map((p) => p.split("."));
    this.filters.push((r) => parts.some(([c, op, v]) => compare[op]?.(r[c], Number(v))));
    return this;
  }
  order(c: string, o?: { ascending?: boolean }) { this.sort = [c, o?.ascending ?? true]; return this; }
  limit(n: number) { this.slice = [0, n - 1]; return this; }
  range(a: number, b: number) { this.slice = [a, b]; return this; }
  single() { this.one = true; return this; }
  maybeSingle() { this.one = true; return this; }
  insert(v: Row) { this.action = "insert"; this.payload = v; return this; }
  update(v: Row) { this.action = "update"; this.payload = v; return this; }
  delete() { this.action = "delete"; return this; }

  private run() {
    const all = db[this.table] ?? (db[this.table] = []);
    if (this.action === "insert") {
      const row = { id: `${this.table}-${Date.now()}`, created_at: new Date().toISOString(), ...this.payload };
      all.push(row);
      return { data: this.one ? row : [row], error: null, count: 1 };
    }
    let rows = all.filter((r) => this.filters.every((f) => f(r)));
    if (this.action === "update") rows.forEach((r) => Object.assign(r, this.payload));
    if (this.action === "delete") db[this.table] = all.filter((r) => !rows.includes(r));
    const count = rows.length;
    if (this.sort) {
      const [c, asc] = this.sort;
      rows = [...rows].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (asc ? 1 : -1));
    }
    if (this.slice) rows = rows.slice(this.slice[0], this.slice[1] + 1);
    const data = rows.map(withRelations);
    return { data: this.head ? null : this.one ? data[0] ?? null : data, error: null, count };
  }

  then<T>(resolve: (v: any) => T, reject?: (e: unknown) => T) {
    return Promise.resolve(this.run()).then(resolve, reject);
  }
}

export function createMockClient(readRole: () => string | undefined) {
  const setRole = (who: string) => {
    if (typeof document !== "undefined") document.cookie = `${MOCK_COOKIE}=${who}; path=/`;
  };
  const current = () => mockUser(readRole());
  const signIn = (email = "") => {
    const who = /agencia|proveedor|guia/i.test(email) ? "agencia" : "turista";
    setRole(who);
    return { data: { user: USERS[who], session: {} }, error: null };
  };
  return {
    from: (table: string) => new Query(table),
    rpc: async () => ({ data: null, error: null }),
    auth: {
      getUser: async () => ({ data: { user: current() }, error: null }),
      signInWithPassword: async ({ email }: { email: string }) => signIn(email),
      signInWithOAuth: async () => { signIn(); window.location.assign("/"); return { data: {}, error: null }; },
      signUp: async ({ email }: { email: string }) => ({ data: { user: { email }, session: null }, error: null }),
      signOut: async () => { setRole("nadie"); return { error: null }; },
      updateUser: async ({ data }: { data?: Row } = {}) => {
        const user = USERS[readRole() ?? ""];
        if (user && data) {
          Object.assign(user.user_metadata, data);
          if (data.avatar_url) localStorage.setItem(photoKey(user.id), data.avatar_url);
          window.dispatchEvent(new Event("routa:user"));
        }
        return { data: { user: current() }, error: null };
      },
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      onAuthStateChange: (cb: (event: string, session: any) => void) => {
        setTimeout(() => { const user = current(); cb("INITIAL_SESSION", user ? { user } : null); }, 0);
        return { data: { subscription: { unsubscribe() {} } } };
      },
    },
  };
}
