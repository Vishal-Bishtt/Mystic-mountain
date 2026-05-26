import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { profileUpdateSchema } from "@/validators";
import { UserService } from "@/services/UserService";
import { successResponse, errorResponse } from "@/utils/api-response";

// GET /api/users/profile
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return errorResponse("Authentication credentials required", 401);
    }

    const profile = await UserService.getUserProfile(session.user.id);
    return successResponse(profile, "User profile fetched successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Profile Error:", err);
    return errorResponse(err.message || "Failed to fetch user profile", 500);
  }
}

// PATCH /api/users/profile
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return errorResponse("Authentication credentials required", 401);
    }

    const body = await req.json();

    // Validate body schema
    const validationResult = profileUpdateSchema.safeParse(body);
    if (!validationResult.success) {
      return errorResponse("Validation error", 400, validationResult.error.flatten().fieldErrors);
    }

    const updatedUser = await UserService.updateUserProfile(session.user.id, validationResult.data);
    
    return successResponse(
      { id: updatedUser._id, name: updatedUser.name, email: updatedUser.email, role: updatedUser.role, image: updatedUser.image },
      "Profile details updated successfully"
    );
  } catch (error: unknown) {
    const err = error as Error;
    console.error("PATCH Profile Error:", err);
    return errorResponse(err.message || "Failed to update profile", 500);
  }
}
