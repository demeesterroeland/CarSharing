import { listHandler } from "@/lib/api/crud-handler";
import { getLockedYears } from "@/lib/queries/change-log";

// For every member: the forms show an entry in a locked year read-only.
export const GET = listHandler(getLockedYears);
