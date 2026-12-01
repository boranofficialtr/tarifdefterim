import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const sourceDirectory = 'content/recipes';
const outputFile = 'public/content/recipes.json';
const files = (await readdir(sourceDirectory)).filter((file) => file.endsWith('.json')).sort();
const recipes = [];

for (const file of files) {
  const recipe = JSON.parse(await readFile(join(sourceDirectory, file), 'utf8'));
  if (recipe.title) recipes.push(recipe);
}

await writeFile(outputFile, `${JSON.stringify({ recipes }, null, 2)}\n`);
console.log(`Built ${recipes.length} recipes.`);
