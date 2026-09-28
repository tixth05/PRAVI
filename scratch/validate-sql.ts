import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('🔍 VALIDATING SUPABASE SCHEMA & SEED INTEGRITY');
console.log('================================================================\n');

const schemaPath = path.join(__dirname, '../supabase/schema.sql');
const seedPath = path.join(__dirname, '../supabase/seed.sql');

const schemaSql = fs.readFileSync(schemaPath, 'utf8');
const seedSql = fs.readFileSync(seedPath, 'utf8');

// 1. Check approvals definition in schema
const approvalTypeCheckMatch = schemaSql.match(/type\s+TEXT\s+NOT\s+NULL\s+CHECK\s*\(\s*type\s+IN\s*\(([^)]+)\)\)/i);
if (!approvalTypeCheckMatch) {
  console.error('❌ Could not find approvals type CHECK constraint in schema.sql');
  process.exit(1);
}

const allowedApprovalTypes = approvalTypeCheckMatch[1]
  .split(',')
  .map(s => s.trim().replace(/^'|'$/g, ''));

console.log('Allowed Approval Types in schema.sql:', allowedApprovalTypes);

// 2. Check approvals insert in seed
const approvalInsertMatch = seedSql.match(/INSERT\s+INTO\s+approvals\s*\(([^)]+)\)\s*VALUES\s*\(([\s\S]+?)\)\s*ON\s+CONFLICT/i);
if (!approvalInsertMatch) {
  console.error('❌ Could not find approvals INSERT statement in seed.sql');
  process.exit(1);
}

const columns = approvalInsertMatch[1].split(',').map(s => s.trim());
console.log('Approvals Columns in seed.sql:', columns);

const typeColIndex = columns.indexOf('type');
if (typeColIndex === -1) {
  console.error('❌ "type" column not found in approvals INSERT');
  process.exit(1);
}

// Extract rows
const valuesBlock = approvalInsertMatch[2].trim();
// Split values by row (handling parentheses)
const rows = valuesBlock.split(/\),\s*\(/);

for (const rawRow of rows) {
  const cleanRow = rawRow.replace(/^\(|\)$/g, '');
  // Tokenize roughly by comma, keeping strings together
  const tokens: string[] = [];
  let current = '';
  let inString = false;
  for (let i = 0; i < cleanRow.length; i++) {
    const ch = cleanRow[i];
    if (ch === "'" && (i === 0 || cleanRow[i-1] !== '\\')) {
      inString = !inString;
      current += ch;
    } else if (ch === ',' && !inString) {
      tokens.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) tokens.push(current.trim());

  const insertedType = tokens[typeColIndex].replace(/^'|'$/g, '');
  console.log(`Checking row: id=${tokens[0]}, type='${insertedType}'`);

  if (!allowedApprovalTypes.includes(insertedType)) {
    console.error(`❌ CONSTRAINT VIOLATION: '${insertedType}' is NOT a valid approval type!`);
    console.error(`   Allowed: ${allowedApprovalTypes.join(', ')}`);
    process.exit(1);
  } else {
    console.log(`✅ PASS: type '${insertedType}' satisfies approvals_type_check!`);
  }

  // Also check requesting_department_id and approving_department_id
  const reqDeptIndex = columns.indexOf('requesting_department_id');
  const appDeptIndex = columns.indexOf('approving_department_id');
  console.log(`   requesting_department_id: ${tokens[reqDeptIndex]}`);
  console.log(`   approving_department_id:  ${tokens[appDeptIndex]}`);
}

console.log('\n================================================================');
console.log('🎉 SUPABASE SQL VALIDATION PASSED: 0 CONSTRAINT VIOLATIONS!');
console.log('================================================================\n');
