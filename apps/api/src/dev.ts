import { spawn } from "node:child_process";

const children = [
  spawn("tsx", ["src/server.ts"], {
    stdio: "inherit",
    shell: true,
  }),
  spawn("tsx", ["src/worker.ts"], {
    stdio: "inherit",
    shell: true,
  }),
];

let shuttingDown = false;

function shutdown(exitCode: number) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  for (const child of children) {
    child.kill("SIGTERM");
  }

  process.exit(exitCode);
}

for (const child of children) {
  child.on("exit", (code) => {
    shutdown(code ?? 0);
  });
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
