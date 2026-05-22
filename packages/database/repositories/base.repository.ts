import { eq, getTableColumns } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import { db } from "../db";

export class BaseRepository<TTable, TInsert, TSelect> {
  constructor(private table: TTable) {}

  async create(data: TInsert): Promise<TSelect> {
    const results = (await db
      .insert(this.table as PgTable)
      .values(data as Record<string, unknown>)
      .returning()) as TSelect[];

    const result = results[0];
    if (!result) {
      throw new Error("Failed to create record");
    }

    return result;
  }

  async findByField(field: string, value: unknown): Promise<TSelect> {
    const columns = getTableColumns(this.table as PgTable);
    const column = columns[field];

    if (!column) {
      throw new Error(`Unknown field: ${field}`);
    }

    const results = (await db
      .select()
      .from(this.table as PgTable)
      .where(eq(column, value))) as TSelect[];

    const result = results[0];
    if (!result) {
      throw new Error("Record not found");
    }

    return result;
  }

  async findAll(): Promise<TSelect[]> {
    return db.select().from(this.table as PgTable) as Promise<TSelect[]>;
  }
}
