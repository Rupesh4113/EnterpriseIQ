import { NextRequest, NextResponse } from "next/server";
import { engine, signToken } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  const { email, full_name, password, role = "analyst", department = "Supply Chain" } = await req.json();
  const lower = String(email).toLowerCase();
  if (engine.users.some((u) => u.email === lower)) {
    return NextResponse.json({ detail: "Email already registered" }, { status: 409 });
  }
  const newUser = {
    id: engine.users.length + 1,
    email: lower,
    full_name,
    password,
    role,
    department,
    created_at: new Date().toISOString(),
  };
  engine.users.push(newUser);
  engine.logAudit(lower, role, "USER_REGISTER", "auth/register", { department });
  const access_token = signToken({ sub: lower, name: full_name, role, department });
  return NextResponse.json(
    {
      access_token,
      token_type: "bearer",
      user: { email: lower, full_name, role, department },
    },
    { status: 201 }
  );
}
