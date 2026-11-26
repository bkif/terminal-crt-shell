export interface VfsNode {
  type: "dir" | "file";
  content?: string;
  children?: Record<string, VfsNode>;
}

const ROOT: VfsNode = {
  type: "dir",
  children: {
    home: {
      type: "dir",
      children: {
        "readme.txt": { type: "file", content: "Welcome to CRT Shell v1.0. Type 'help' for commands." },
        "notes.md": { type: "file", content: "# Notes\n- Phosphor glow active\n- VFS mounted" },
      },
    },
    etc: {
      type: "dir",
      children: {
        "motd": { type: "file", content: "AUTHORIZED ACCESS ONLY" },
      },
    },
  },
};

export class VirtualShell {
  private cwd: string[] = ["home"];

  private resolve(parts: string[]): VfsNode | null {
    let node: VfsNode = ROOT;
    for (const p of parts) {
      if (node.type !== "dir" || !node.children?.[p]) return null;
      node = node.children[p];
    }
    return node;
  }

  getPrompt(): string {
    return `/${this.cwd.join("/")}$`;
  }

  exec(raw: string): string {
    const [cmd, arg] = raw.trim().split(/\s+/);
    if (!cmd) return "";
    if (cmd === "help") return "Commands: ls, cd <dir>, cat <file>, tree, neofetch, clear";
    if (cmd === "neofetch") return "OS: CRT-Linux 6.12\nShell: vfs-sh\nDisplay: 60Hz Phosphor";
    if (cmd === "clear") return "__CLEAR__";

    if (cmd === "ls") {
      const dir = this.resolve(this.cwd);
      return dir?.children ? Object.keys(dir.children).join("  ") : "";
    }

    if (cmd === "cd") {
      if (!arg || arg === "/") { this.cwd = []; return ""; }
      if (arg === "..") { this.cwd.pop(); return ""; }
      const next = [...this.cwd, arg];
      const node = this.resolve(next);
      if (node?.type === "dir") { this.cwd = next; return ""; }
      return `cd: ${arg}: No such directory`;
    }

    if (cmd === "cat") {
      if (!arg) return "cat: missing file";
      const node = this.resolve([...this.cwd, arg]);
      return node?.type === "file" ? (node.content ?? "") : `cat: ${arg}: Not a file`;
    }

    if (cmd === "tree") {
      return "/\n├── home/\n│   ├── readme.txt\n│   └── notes.md\n└── etc/\n    └── motd";
    }

    return `${cmd}: command not found`;
  }
}
