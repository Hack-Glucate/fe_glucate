const fs = require('fs');
const path = require('path');

const dirs = [
  path.join(__dirname, 'src', 'screens'),
  path.join(__dirname, 'src', 'components')
];

for (const dir of dirs) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.endsWith('.js')) {
      const filePath = path.join(dir, file);
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace #f8fafc which is the main background color
      content = content.replace(/backgroundColor:\s*['"]#f8fafc['"]/g, "backgroundColor: 'transparent'");
      // Scan screen uses C.bg
      content = content.replace(/backgroundColor:\s*C\.bg/g, "backgroundColor: 'transparent'");
      
      // Specifically target Header.js header style
      if (file === 'Header.js') {
         content = content.replace(/backgroundColor:\s*['"]#ffffff['"]/g, "backgroundColor: 'transparent'");
      }
      
      fs.writeFileSync(filePath, content);
    }
  }
}
console.log('Backgrounds updated to transparent!');
