import { NextRequest, NextResponse } from "next/server";
import { engine, signToken } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const user = engine.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || user.password !== password) {
    return NextResponse.json({ detail: "Invalid email or password" }, { status: 401 });
  }
  engine.logAudit(user.email, user.role, "USER_LOGIN", "auth/login");
  const access_token = signToken({
    sub: user.email,
    name: user.full_name,
    role: user.role,
    department: user.department,
  });
  return NextResponse.json({
    access_token,
    token_type: "bearer",
    user: {
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department,
    },
  });
}
