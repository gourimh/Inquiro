// Script to verify all routes are correct (no authorize calls)
const fs = require('fs');
const path = require('path');

const routesDir = path.join(__dirname, 'src', 'routes');
const routeFiles = fs.readdirSync(routesDir).filter(f => f.endsWith('.routes.js'));

console.log('🔍 Verifying all routes...\n');

let hasErrors = false;

routeFiles.forEach(file => {
  const filePath = path.join(routesDir, file);
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Check for authorize calls
  if (content.includes('auth.authorize')) {
    console.log(`❌ ${file}: Contains auth.authorize call`);
    hasErrors = true;
    
    // Show the line
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('auth.authorize')) {
        console.log(`   Line ${idx + 1}: ${line.trim()}`);
      }
    });
  } else {
    console.log(`✅ ${file}: No authorize calls (correct)`);
  }
});

console.log('\n' + '='.repeat(50));

if (hasErrors) {
  console.log('❌ ERRORS FOUND: Some routes still use auth.authorize');
  console.log('   Please remove all auth.authorize calls from routes.');
  process.exit(1);
} else {
  console.log('✅ ALL ROUTES VERIFIED: No authorize calls found');
  console.log('   All routes only use auth.authenticate (correct)');
  process.exit(0);
}

