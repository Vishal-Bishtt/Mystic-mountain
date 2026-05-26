import { auth } from "@/auth";
import { UserService } from "@/services/UserService";
import { successResponse, errorResponse } from "@/utils/api-response";

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const users = await UserService.getAllUsers();
    return successResponse(users, "All system user profiles retrieved");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Users Admin Error:", err);
    return errorResponse(err.message || "Failed to retrieve user directory", 500);
  }
}
