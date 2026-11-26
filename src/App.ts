import { VirtualShell } from "./shell/vfs";

export function mountApp(root: HTMLElement): void {
  const shell = new VirtualShell();
  const history: string[] = [];
  let histIdx = 0;

  root.innerHTML = `
    <div style="min-height:100vh;padding:24px;background:radial-gradient(circle,#052e16,#020617);">
      <div id="crt" style="max-width:780px;margin:0 auto;border:2px solid #22c55e;border-radius:14px;padding:18px;background:#020617;box-shadow:0 0 30px rgba(34,197,94,0.2);">
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:12px;">
          <span>CRT-SHELL // VFS</span>
          <label><input id="scan-toggle" type="checkbox" checked> Scanlines</label>
        </div>
        <div id="output" style="min-height:320px;white-space:pre-wrap;font-size:13px;line-height:1.45;">Welcome! Type 'help' to begin.\n</div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <span id="prompt">${shell.getPrompt()}</span>
          <input id="cmd-in" type="text" autofocus style="flex:1;background:transparent;border:none;color:#4ade80;font-family:monospace;font-size:13px;outline:none;">
        </div>
      </div>
    </div>
  `;

  const output = root.querySelector<HTMLElement>("#output")!;
  const promptEl = root.querySelector<HTMLElement>("#prompt")!;
  const input = root.querySelector<HTMLInputElement>("#cmd-in")!;

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && histIdx > 0) {
      histIdx--;
      input.value = history[histIdx] ?? "";
    } else if (e.key === "Enter") {
      const cmd = input.value;
      if (cmd.trim()) {
        history.push(cmd);
        histIdx = history.length;
      }
      const res = shell.exec(cmd);
      if (res === "__CLEAR__") {
        output.textContent = "";
      } else {
        output.textContent += `${shell.getPrompt()} ${cmd}\n${res ? res + "\n" : ""}`;
      }
      promptEl.textContent = shell.getPrompt();
      input.value = "";
    }
  });
}
