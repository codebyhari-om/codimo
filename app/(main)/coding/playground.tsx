"use client";

import { useState } from "react";
import { Code2, Play, RotateCcw, CheckCircle2, Terminal, Lightbulb } from "lucide-react";

type Exercise = {
  id: string;
  type: "predict" | "fill" | "debug" | "write";
  title: string;
  description: string;
  starter: string;
  expectedOutput: string;
  prompt?: string;
  hint: string;
};

const exercises: Exercise[] = [
  {
    id: "predict",
    type: "predict",
    title: "Predict the Output",
    description: "Read the code carefully. What will Python print?",
    starter: "name = 'Codimo'\nprint('Hello, ' + name)",
    expectedOutput: "Hello, Codimo",
    prompt: "Run the code and compare the output with your prediction.",
    hint: "The + operator joins strings together.",
  },
  {
    id: "fill",
    type: "fill",
    title: "Fill in the Code",
    description: "Complete the print statement so it displays the sum.",
    starter: "a = 12\nb = 8\nprint(____)",
    expectedOutput: "20",
    prompt: "Replace the blank with a + b.",
    hint: "Use the two variable names and the addition operator.",
  },
  {
    id: "debug",
    type: "debug",
    title: "Debug the Code",
    description: "Fix the bug so the program prints 15.",
    starter: "a = 10\nb = 5\nprint(a - b)",
    expectedOutput: "15",
    prompt: "The program should add the values, not subtract them.",
    hint: "Change the operator inside print().",
  },
  {
    id: "write",
    type: "write",
    title: "Write Your Own Code",
    description: "Write a program that prints the message: I am learning Python!",
    starter: "# Write your code below\n",
    expectedOutput: "I am learning Python!",
    prompt: "Use print() with a string.",
    hint: "Strings can be written inside single or double quotes.",
  },
];

export const CodingPlayground = () => {
  const [activeId, setActiveId] = useState("predict");
  const [code, setCode] = useState(exercises[0].starter);
  const [output, setOutput] = useState("");
  const [state, setState] = useState<"idle" | "running" | "success" | "error">("idle");
  const [hintVisible, setHintVisible] = useState(false);

  const active = exercises.find((item) => item.id === activeId)!;

  const changeExercise = (id: string) => {
    const next = exercises.find((item) => item.id === id)!;
    setActiveId(id);
    setCode(next.starter);
    setOutput("");
    setState("idle");
    setHintVisible(false);
  };

  const runCode = async () => {
    setState("running");
    setOutput("Running Python…");
    try {
      const response = await fetch("/api/run-python", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (!response.ok) {
        setOutput(data.error ?? "Execution service is not configured yet.");
        setState("error");
        return;
      }
      const result = (data.output ?? "").trim();
      setOutput(result || "(No output)");
      setState(result === active.expectedOutput ? "success" : "idle");
    } catch {
      setOutput("Could not connect to the Python execution service.");
      setState("error");
    }
  };

  const resetCode = () => {
    setCode(active.starter);
    setOutput("");
    setState("idle");
  };

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-green-100 p-3 text-green-700"><Code2 className="h-7 w-7" /></div>
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-800">Coding Playground</h1>
          <p className="text-sm text-neutral-500">Practice Python by predicting, completing, debugging, and writing code.</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {exercises.map((exercise) => (
          <button
            key={exercise.id}
            onClick={() => changeExercise(exercise.id)}
            className={`rounded-xl border-2 border-b-4 p-3 text-left transition ${activeId === exercise.id ? "border-green-500 bg-green-50" : "border-neutral-200 hover:bg-neutral-50"}`}
          >
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">{exercise.type}</p>
            <p className="mt-1 text-sm font-bold text-neutral-700">{exercise.title}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl border-2 border-neutral-200 p-5">
          <h2 className="mb-2 text-lg font-bold text-neutral-800">{active.title}</h2>
          <p className="text-sm leading-6 text-neutral-600">{active.description}</p>
          {active.prompt && <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{active.prompt}</div>}
          <button onClick={() => setHintVisible((v) => !v)} className="mt-4 flex items-center gap-2 text-sm font-semibold text-amber-700">
            <Lightbulb className="h-4 w-4" /> {hintVisible ? "Hide hint" : "Show hint"}
          </button>
          {hintVisible && <div className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{active.hint}</div>}
          <div className="mt-5 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-500">
            <strong>Exercise goal:</strong> Output should match the expected result to complete this practice.
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border-2 border-neutral-800 bg-neutral-950">
          <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-3 text-sm text-neutral-300">
            <span>main.py</span>
            <button onClick={resetCode} className="flex items-center gap-1 text-xs hover:text-white"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
          </div>
          <textarea
            value={code}
            onChange={(e) => { setCode(e.target.value); setState("idle"); }}
            spellCheck={false}
            aria-label="Python code editor"
            className="min-h-[250px] w-full resize-y bg-neutral-950 p-4 font-mono text-sm leading-6 text-green-300 outline-none"
          />
          <div className="flex items-center justify-between border-t border-neutral-800 p-3">
            <span className="text-xs text-neutral-400">Python · sandboxed execution</span>
            <button onClick={runCode} disabled={state === "running"} className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-60">
              <Play className="h-4 w-4" /> {state === "running" ? "Running…" : "Run code"}
            </button>
          </div>
          <div className="border-t border-neutral-800 bg-neutral-900 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-300"><Terminal className="h-4 w-4" /> Output</div>
            <pre className="min-h-10 whitespace-pre-wrap break-words font-mono text-sm text-neutral-200">{output || "Your program output will appear here."}</pre>
            {state === "success" && <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-green-400"><CheckCircle2 className="h-4 w-4" /> Expected output matched! Nice work.</div>}
            {state === "error" && <div className="mt-3 text-sm text-rose-400">Execution error or service unavailable.</div>}
          </div>
        </section>
      </div>
      <p className="mt-4 text-xs text-neutral-400">Code execution requires a configured sandbox service. Codimo never executes submitted code directly on its Next.js server.</p>
    </div>
  );
};
