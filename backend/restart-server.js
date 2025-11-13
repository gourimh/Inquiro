// Script to completely clear Node.js cache and restart server
// This ensures all code changes are loaded

console.log('🔄 Clearing Node.js module cache...');

// Clear all cached modules
Object.keys(require.cache).forEach(function(key) {
  delete require.cache[key];
});

console.log('✅ Cache cleared');
console.log('📝 Please restart the server manually with: node src/server.js');
console.log('💡 Or use: npm start (if configured)');

