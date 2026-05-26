import { NextRequest } from "next/server";
import { registerSchema } from "@/validators";
import { UserService } from "@/services/UserService";
import { successResponse, errorResponse } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate schema
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return errorResponse("Validation error", 400, validationResult.error.flatten().fieldErrors);
    }

    const { name, email, password } = validationResult.data;
    const user = await UserService.registerUser({
      name,
      email,
      password,
      role: "user",
    });

    return successResponse(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      "User registered successfully",
      211
    );
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Register Error:", err);
    return errorResponse(err.message || "Failed to register user", 500);
  }
}
