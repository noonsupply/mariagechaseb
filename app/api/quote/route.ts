import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86400000);
}

export async function GET() {
  const dir = path.join(process.cwd(), "public", "citations");

  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.startsWith("citation") && f.endsWith(".txt"));
    if (files.length === 0) throw new Error("no files");

    files.sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] ?? "0", 10);
      const nb = parseInt(b.match(/\d+/)?.[0] ?? "0", 10);
      return na - nb;
    });

    const idx = getDayOfYear() % files.length;
    const content = fs
      .readFileSync(path.join(dir, files[idx]), "utf-8")
      .trim();

    const match = content.match(/^"(.+)"\s*[—–-]\s*(.+)$/);
    if (match) {
      return NextResponse.json({ text: match[1], author: match[2].trim() });
    }
    return NextResponse.json({ text: content, author: "Anonyme" });
  } catch {
    return NextResponse.json({
      text: "Aimer, c'est trouver sa richesse en autrui.",
      author: "Bossuet",
    });
  }
}
