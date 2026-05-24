import fs from "fs";
import path from "path";
import sharp from "sharp";

const dir = "./public/images";

const files = fs
  .readdirSync(dir)
  .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));

console.log(`📸 ${files.length} images trouvées, compression en cours...\n`);

for (const file of files) {
  const input = path.join(dir, file);
  const tmp = input + ".tmp.jpg";
  const stat = fs.statSync(input);
  const before = Math.round(stat.size / 1024);

  await sharp(input)
    .resize(1200, 900, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 75, progressive: true })
    .toFile(tmp);

  const after = Math.round(fs.statSync(tmp).size / 1024);

  fs.unlinkSync(input);
  const finalName = path.join(
    dir,
    path.basename(file, path.extname(file)) + ".jpg"
  );
  fs.renameSync(tmp, finalName);

  const saved =
    before > 0 ? Math.round((1 - after / before) * 100) : 0;
  console.log(
    `✓ ${file.padEnd(20)} ${before}KB → ${after}KB (-${saved}%)`
  );
}

const total = files.reduce((acc, f) => {
  const finalPath = path.join(
    dir,
    path.basename(f, path.extname(f)) + ".jpg"
  );
  return acc + fs.statSync(finalPath).size;
}, 0);

console.log(`\n✅ Terminé ! Poids total : ${Math.round(total / 1024)}KB`);
