import { eq } from "drizzle-orm";
import { db } from "@/db/index.js";
import { Tx } from "@/types/db.t.js";

// import { blueprintTable } from "@/db/schemas/user.schema.js";


/**
 * REPO: Handles raw Data Access.
 * It returns pure data objects to the service.
 */
export const saveOne = async (data: any, tx?: Tx) => {
    const dbInstance = tx || db;
    // MySQL has no .returning(). Use .$returningId() to get the new id,
    // then select the full row if you need it.
    // const [{ id }] = await dbInstance
    //     .insert(blueprintTable)
    //     .values(data)
    //     .$returningId();

    // return getById(String(id));
};

export const getMany = async (limit = 10) => {
    // return await db
    //     .select()
    //     .from(blueprintTable)
    //     .limit(limit);
};

export const getById = async (id: string) => {
    // const [result] = await db
    //     .select()
    //     .from(blueprintTable)
    //     .where(eq(blueprintTable.id, Number(id)))
    //     .limit(1);

    // return result || null;
};