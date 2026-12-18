// import fs from 'fs'
// import path from 'path'

// export default function getComponentPaths() {
//   const baseDir = path.resolve(process.cwd(), 'components')

//   const components = [
//     {
//       path: '~/components',
//       extensions: ['vue'],
//       pathPrefix: false,
//     },
//   ]

//   for (const folder of getAllFolderPaths(baseDir)) {
//     components.push({
//       path: folder,
//       extensions: ['vue'],
//       pathPrefix: false,
//     })
//   }

//   return components
// }

// function getAllFolderPaths(dir: string): string[] {
//   const results: string[] = []

//   if (!fs.existsSync(dir)) return results

//   const items = fs.readdirSync(dir)

//   for (const item of items) {
//     const fullPath = path.join(dir, item)

//     if (fs.statSync(fullPath).isDirectory()) {
//       const aliasPath =
//         '~/' +
//         path
//           .relative(path.resolve(process.cwd(), 'app'), fullPath)
//           .replace(/\\/g, '/')

//       results.push(aliasPath)

//       results.push(...getAllFolderPaths(fullPath))
//     }
//   }

//   return results
// }


import fs from 'fs';
import path from 'path';

export default () => {
  const components = [{ path: '~/components', extensions: ['vue'] }];

  for (const e of getAllFolderPaths('./components', '')) components.push({ path: `~/${e}`, extensions: ['vue'] });

  return components;
};

function getAllFolderPaths(baseDir, dir) {
  const results = [];

  try {
    const filesAndFolders = fs.readdirSync(path.join(baseDir, dir));

    for (const item of filesAndFolders) {
      const itemPath = path.join(baseDir, dir, item);
      const stat = fs.statSync(itemPath);

      if (stat.isDirectory()) {
        results.push(path.join(baseDir, dir, item));
        const subFolderPaths = getAllFolderPaths(baseDir, path.join(dir, item));
        results.push(...subFolderPaths);
      }
    }
  } catch (e) {
    console.log(`Get folders error:`, e.message);
  }

  return results;
}
