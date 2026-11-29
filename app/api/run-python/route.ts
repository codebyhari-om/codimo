import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in to run code." }, { status: 401 });

  const sandboxUrl = process.env.PISTON_URL;
  if (!sandboxUrl) {
    return NextResponse.json(
      { error: "Python sandbox is not configured. Set PISTON_URL to your self-hosted Piston service." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    if (typeof body.code !== "string" || body.code.length > 10000) {
      return NextResponse.json({ error: "Code must be text and no longer than 10,000 characters." }, { status: 400 });
    }

    const base = sandboxUrl.replace(/\/$/, "");\n    const runtimesResponse = await fetch(`${base}/api/v2/runtimes`, { signal: AbortSignal.timeout(5000) });\n    if (!runtimesResponse.ok) return NextResponse.json({ error: "Sandbox runtime list unavailable." }, { status: 502 });\n    const runtimes = await runtimesResponse.json();\n    const pythonRuntime = runtimes.find((runtime: { language: string; version: string; aliases?: string[] }) => runtime.language.toLowerCase() === "python" || runtime.aliases?.includes("python"));\n    if (!pythonRuntime) return NextResponse.json({ error: "Python is not installed in the sandbox." }, { status: 502 });\n\n    const response = await fetch(`${base}/api/v2/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: "python",
        version: pythonRuntime.version,
        files: [{ name: "main.py", content: body.code }],
        stdin: "",
        run_timeout: 3000,
        compile_timeout: 3000,
        run_memory_limit: 67108864,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Sandbox execution failed. Please try again." }, { status: 502 });
    }

    const result = await response.json();
    return NextResponse.json({
      output: result.run?.output ?? result.run?.stdout ?? "",
      error: result.run?.stderr ?? "",
      exitCode: result.run?.code ?? null,
    });
  } catch {
    return NextResponse.json({ error: "Unable to reach the sandbox service." }, { status: 502 });
  }
}
