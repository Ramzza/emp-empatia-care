import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const root = process.cwd();
const sandbox = mkdtempSync(join(tmpdir(), "empatia-preview-"));
const project = join(sandbox, "project");
const fakeBin = join(sandbox, "bin");
const log = join(sandbox, "calls.log");
const tunnelUrl = "https://test-preview-url.trycloudflare.com";
const tunnelUrlPattern = "https://test-preview-url\\.trycloudflare\\.com"; // dots escaped: match only this host
// The script targets Windows PowerShell 5.1 and PowerShell 7; CI runners include pwsh, so CI never skips.
const hasPwsh = spawnSync("pwsh", ["-NoProfile", "-Command", "exit 0"]).status === 0;
const skip = !hasPwsh && !process.env.CI ? "PowerShell 7 (pwsh) is not installed" : false;
after(() => rmSync(sandbox, { recursive: true, force: true }));

// Stand-ins for docker and curl record each call, so the script runs without Docker or a network.
mkdirSync(join(project, "scripts"), { recursive: true });
mkdirSync(fakeBin);
copyFileSync(join(root, "scripts/preview-tunnel.ps1"), join(project, "scripts/preview-tunnel.ps1"));
writeFileSync(join(fakeBin, "docker"), `#!/usr/bin/env bash
echo "docker $* | PUBLIC_ORIGIN=\${PUBLIC_ORIGIN:-} HASH=\${GATE_PASSWORD_HASH:-}" >> "$FAKE_LOG"
case " $* " in
  *" ps "*) [[ -n \${FAKE_RUNNING:-} ]] && echo container-id ;;
  *" logs "*) echo "tunnel-1  | INF |  ${tunnelUrl}  |" ;;
  *" hash-password "*) echo '$2a$14$fakehash' ;;
esac
exit 0
`);
writeFileSync(join(fakeBin, "curl"), "#!/usr/bin/env bash\nprintf 200\n");
chmodSync(join(fakeBin, "docker"), 0o755);
chmodSync(join(fakeBin, "curl"), 0o755);

function preview(command: string, env: Record<string, string> = {}) {
  writeFileSync(log, "");
  const result = spawnSync("pwsh", ["-NoProfile", "-NonInteractive", "-File", join(project, "scripts/preview-tunnel.ps1"), command], {
    encoding: "utf8", env: { ...process.env, PATH: `${fakeBin}:${process.env.PATH}`, FAKE_LOG: log, ...env },
  });
  return { ...result, calls: readFileSync(log, "utf8").trim().split("\n").filter(Boolean) };
}

test("PRD-010: the preview refuses to start without clinic.json", { skip }, () => {
  const result = preview("up");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /clinic\.json is missing/);
  assert.equal(result.calls.length, 0);
});

test("PRD-010: the preview publishes the gate with generated secrets and the tunnel URL as origin", { skip }, () => {
  writeFileSync(join(project, "clinic.json"), "{}");
  const first = preview("up");
  assert.equal(first.status, 0, first.stderr);
  const secretsPath = join(project, ".env.tunnel");
  assert.equal(statSync(secretsPath).mode & 0o777, 0o600);
  const secrets = readFileSync(secretsPath, "utf8");
  assert.match(secrets, /^APP_SECRET=[0-9a-f]{64}$/m);
  const adminPassword = secrets.match(/^ADMIN_PASSWORD=([0-9a-f]{32})$/m)?.[1] || "";
  const gatePassword = secrets.match(/^GATE_PASSWORD=([0-9a-f]{24})$/m)?.[1] || "";
  assert.ok(adminPassword && gatePassword);

  const compose = first.calls.filter((call) => call.startsWith("docker compose"));
  assert.ok(compose.every((call) => call.includes("--env-file .env.tunnel -f compose.tunnel.yaml")));
  const tunnelStart = first.calls.findIndex((call) => / up -d tunnel /.test(call));
  const appStart = first.calls.findIndex((call) => / up -d --build app mailpit gate /.test(call));
  assert.ok(tunnelStart >= 0 && appStart > tunnelStart, first.calls.join("\n"));
  assert.match(first.calls[appStart] || "", new RegExp(`PUBLIC_ORIGIN=${tunnelUrlPattern} HASH=\\$2a\\$14\\$fakehash$`));
  assert.ok(first.calls.some((call) => call.includes("hash-password --plaintext " + gatePassword)));
  assert.match(first.stdout, new RegExp(`Preview URL: +${tunnelUrlPattern}`));
  assert.match(first.stdout, new RegExp(`Shared login: +preview / ${gatePassword}`));
  assert.doesNotMatch(first.stdout, new RegExp(adminPassword));

  assert.equal(preview("up").status, 0);
  assert.equal(readFileSync(secretsPath, "utf8"), secrets, "secrets are reused");
  assert.match(preview("status", { FAKE_RUNNING: "1" }).stdout, new RegExp(tunnelUrlPattern));
  assert.match(preview("status").stdout, /not running/);
  assert.ok(preview("reset").calls.some((call) => call.includes(" down --volumes")));
});

test("PRD-010: only the tunnel is public, and the gate requires a password and trusts Cloudflare's client IP", () => {
  const compose = readFileSync(join(root, "compose.tunnel.yaml"), "utf8");
  const app = compose.slice(compose.indexOf("\n  app:"), compose.indexOf("\n  mailpit:"));
  assert.match(app, /target: production/);
  assert.doesNotMatch(app, /ports:/);
  assert.match(compose, /command: tunnel --no-autoupdate --url http:\/\/gate:8080/);
  assert.doesNotMatch(compose, /- "(?!127\.0\.0\.1:)[^"]*:\d+"/, "published ports bind to localhost only");
  const caddyfile = readFileSync(join(root, "deploy/preview/Caddyfile"), "utf8");
  assert.match(caddyfile, /basic_auth \{\s*\{\$GATE_USER\} \{\$GATE_PASSWORD_HASH\}\s*\}/);
  assert.match(caddyfile, /header_up X-Real-IP \{http\.request\.header\.CF-Connecting-IP\}/);
  assert.doesNotMatch(caddyfile, /^\s*log\b/m, "no access log: URLs contain appointment IDs");
  assert.match(readFileSync(join(root, ".gitignore"), "utf8"), /^\.env\.\*$/m);
});
