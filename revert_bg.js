const fs = require('fs');
const path = require('path');

const dirs = [
  path.join(__dirname, 'src', 'screens'),
  path.join(__dirname, 'src', 'components')
];

for (const dir of dirs) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.endsWith('.js') && file !== 'CustomTabBar.js') {
      const filePath = path.join(dir, file);
      let content = fs.readFileSync(filePath, 'utf8');
      
      if (file === 'Header.js') {
          content = content.replace(/backgroundColor:\s*['"]transparent['"]/g, "backgroundColor: '#ffffff'");
      } else {
          content = content.replace(/backgroundColor:\s*['"]transparent['"]/g, "backgroundColor: '#f8fafc'");
      }
      
      fs.writeFileSync(filePath, content);
    }
  }
}
console.log('Backgrounds reverted!');
