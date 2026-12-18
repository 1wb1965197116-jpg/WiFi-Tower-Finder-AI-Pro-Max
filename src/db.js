const { Pool } = require('pg');

// Opt-in: no connection is created until this function is called.
function createPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  return new Pool({ connectionString: process.env.DATABASE_URL });
}
module.exports = { createPool };
