import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  clearAllUserFeedback,
  deleteUserFeedbackItem,
  listUserFeedback,
  markAllFeedbackRead,
} from "@/lib/feedback";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { items, configured } = await listUserFeedback();
    const unreadCount = items.filter((item) => !item.read).length;
    return NextResponse.json({ items, unreadCount, configured });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load user feedback.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await markAllFeedbackRead();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to mark feedback as read.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id")?.trim();
    if (id) {
      await deleteUserFeedbackItem(id);
    } else {
      await clearAllUserFeedback();
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete feedback.",
      },
      { status: 500 }
    );
  }
}
