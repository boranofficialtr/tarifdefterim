import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const sourceDirectory = 'content/recipes';
const outputFile = 'public/content/recipes.json';

let files = [];
try {
  files = (await readdir(sourceDirectory)).filter((f) => f.endsWith('.json')).sort();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const recipes = [];
for (const file of files) {
  try {
    const recipe = JSON.parse(await readFile(join(sourceDirectory, file), 'utf8'));
    if (recipe.title) recipes.push(recipe);
  } catch (error) {
    console.warn(`Atlandı: ${file} (${error.message})`);
  }
}

await mkdir(dirname(outputFile), { recursive: true });
await writeFile(outputFile, `${JSON.stringify({ recipes }, null, 2)}\n`);
console.log(`Built ${recipes.length} recipes.`);
