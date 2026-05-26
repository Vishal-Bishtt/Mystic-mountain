import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { UserService } from "@/services/UserService";
import { successResponse, errorResponse } from "@/utils/api-response";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    // Prevent self-deletion
    if (session.user.id === id) {
      return errorResponse("Administrative self-deletion is forbidden", 400);
    }

    await UserService.deleteUser(id);
    return successResponse(null, "User deleted successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("DELETE User Admin Error:", err);
    return errorResponse(err.message || "Failed to delete user", 500);
  }
}
