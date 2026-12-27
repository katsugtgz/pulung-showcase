"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { VISITOR_COOKIE } from "@/lib/domain/visitor-store";

/** Put this visitor's demo data back to the start. */
export async function resetDemoAction(): Promise<void> {
  (await cookies()).delete(VISITOR_COOKIE);
  revalidatePath("/", "layout");
}
