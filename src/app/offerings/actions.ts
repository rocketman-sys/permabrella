"use server";

import { auth } from "@/lib/auth";
import { createUserPost } from "@/lib/posts/service";
import { parseExchange } from "@/lib/exchange/validation";
import { updateExchangeQuery } from "@/lib/exchange/queries";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type FormState = { error: string } | null;

function refresh(id: string): never {
  for (const path of ["/offerings", "/search", "/", `/offerings/${id}`]) revalidatePath(path);
  redirect(`/offerings/${id}`);
}
export async function createOfferingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Please sign in before publishing." };
  const result = parseExchange(formData);
  if (!result.ok) return { error: result.error };
  let id: string;
  try {
    id = await createUserPost({ authorId: session.user.id, ...result.listing });
  } catch {
    return { error: "We couldn’t save this listing. Check your connection and try again." };
  }
  return refresh(id);
}

export async function manageExchangeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  const id = String(formData.get("id"));
  const version = new Date(String(formData.get("version")));
  const operation = formData.get("operation");
  if (
    !session?.user?.id ||
    !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
    !Number.isFinite(+version) ||
    (operation !== "close" && operation !== "renew")
  )
    return { error: "Sign in and reopen your listing to manage it." };
  let row;
  try {
    [row] = await updateExchangeQuery(id, session.user.id, version, operation, new Date());
  } catch {
    return { error: "We couldn’t update this listing. Please try again." };
  }
  if (!row)
    return { error: "This listing has changed or is unavailable. Refresh to see the latest details." };
  return refresh(id);
}
