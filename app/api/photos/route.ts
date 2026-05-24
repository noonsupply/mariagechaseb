import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

export async function GET() {
  const dir = path.join(process.cwd(), "public", "images");
  const exts = [".jpg", ".jpeg", ".png", ".webp"];

  try {
    const files = fs
      .readdirSync(dir)
      .filter(
        (f) =>
          /^image\d+/i.test(f) &&
          exts.includes(path.extname(f).toLowerCase())
      )
      .sort((a, b) => {
        const na = parseInt(a.match(/\d+/)?.[0] ?? "0", 10);
        const nb = parseInt(b.match(/\d+/)?.[0] ?? "0", 10);
        return na - nb;
      });

    const photos = files.map((f) => {
      const num = f.match(/\d+/)?.[0] ?? "0";
      return {
        filename: `/images/${f}`,
        key: `image${num}`,
        index: parseInt(num, 10),
      };
    });

    return NextResponse.json({ photos });
  } catch {
    return NextResponse.json({ photos: [] });
  }
}
