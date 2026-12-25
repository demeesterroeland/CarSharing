import { requireAdmin } from "@/lib/api";
import { listHandler } from "@/lib/api/crud-handler";
import { getChangeLog } from "@/lib/queries/change-log";

export const GET = listHandler((db) => getChangeLog(db), requireAdmin);
