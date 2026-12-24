import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const images = sqliteTable("images", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  tag: text("tag").notNull(),
  published: integer("published").notNull().default(1),
  created: integer("created").notNull(),
});

export const scores = sqliteTable("scores", {
  id: text("id").primaryKey(),
  img: text("img").notNull(),
  n: integer("n").notNull(),
  spin: integer("spin").notNull(),
  name: text("name").notNull(),
  ms: integer("ms").notNull(),
  created: integer("created").notNull(),
}, (t) => [index("scores_board").on(t.img, t.n, t.spin, t.ms)]);

/** Tiempos del rompecabezas del día: uno por jugador y por fecha. */
export const daily = sqliteTable("daily", {
  id: text("id").primaryKey(),
  day: text("day").notNull(),
  pid: text("pid").notNull(),
  name: text("name").notNull(),
  ms: integer("ms").notNull(),
  created: integer("created").notNull(),
}, (t) => [index("daily_board").on(t.day, t.ms)]);

export const meta = sqliteTable("meta", { k: text("k").primaryKey(), v: text("v").notNull() });

export const attempts = sqliteTable("attempts", { ip: text("ip").notNull(), at: integer("at").notNull() });
