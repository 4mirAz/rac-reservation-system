import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const outputFile = path.join(rootDir, 'GEMINI_PROJECT_CONTEXT.md');

// Extensions to include
const includeExtensions = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.sql', '.json', '.md', '.css', '.bat'
]);

// Directories & files to ignore
const ignoreDirs = new Set([
  'node_modules', '.git', '.next', 'scratch', '.gemini', '.idea', '.vscode'
]);

const ignoreFiles = new Set([
  'package-lock.json',
  'tsconfig.tsbuildinfo',
  '.env.local',
  'GEMINI_PROJECT_CONTEXT.md'
]);

function shouldIncludeFile(filePath) {
  const base = path.basename(filePath);
  if (ignoreFiles.has(base)) return false;
  if (base.startsWith('.env') && base.endsWith('.local')) return false;
  const ext = path.extname(filePath);
  return includeExtensions.has(ext);
}

function walkDir(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      walkDir(path.join(dir, entry.name), fileList);
    } else if (entry.isFile()) {
      const fullPath = path.join(dir, entry.name);
      if (shouldIncludeFile(fullPath)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const allFiles = walkDir(rootDir).sort();

let output = `# RAC Shared Resource Reservation System - Full Context for Gemini AI

> **Purpose:** This document contains the full architecture, PRD requirements, database schemas, and complete source code for the **RAC (Perbadanan Aset Keretapi / Railway Assets Corporation) Shared Resource Reservation System**.
> 
> **Instructions for Gemini:**
> - You are acting as an expert Full-Stack Engineer and AI Consultant reviewing this Final Year Project (FYP).
> - Use this complete context to answer queries, suggest improvements, explain code logic, write viva/presentation explanations, or design new features.
> - Note: The UI follows a strict government enterprise standard: Biru RAC (\`#1B3A8C\`), Kuning RAC (\`#F5A800\`), zero AI-slop, bilingual support (Malay/English).

---

## 1. Project Overview & Quick Reference

- **Organization:** Perbadanan Aset Keretapi (RAC) - Ministry of Transport Malaysia
- **Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL with RLS, Auth, RPCs).
- **Authentication:** Official email domain restricted to \`@rac.gov.my\`. Auto-confirmed email, status \`pending\` until activated by Admin.
- **Roles:**
  1. \`admin\`: Approves room bookings, activates users, views all reports.
  2. \`it_admin\`: Approves equipment bookings, manages item returns.
  3. \`staff\`: Books meeting rooms (BM-01 to BM-10) and IT equipment (Projectors, Laptops, Cameras, Green Screen, Lighting).
- **Core Business Logic:**
  - **Combined Booking Form:** Allows booking 1 room + multiple equipment items in a single request.
  - **Conflict Prevention:** PostgreSQL \`check_overlap\` and \`available_quantity\` RPCs enforce strict non-overlapping room schedules and inventory count checks.
  - **Dual Parallel Approval:** Room items and equipment items have independent approval tracks (\`approved\`, \`rejected\`, \`pending\`).
  - **FIFO Waiting List:** 2-hour claim window on cancellation/release.
  - **Bilingual:** Full Malay (\`ms\`) and English (\`en\`) support via React Context.

---

## 2. Project File Tree

\`\`\`text
`;

for (const file of allFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  output += `${rel}\n`;
}

output += `\`\`\`

---

## 3. Source Code Files (${allFiles.length} files)

`;

for (const file of allFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const ext = path.extname(file).replace('.', '');
  const lang = ext === 'tsx' || ext === 'ts' ? 'typescript' : ext === 'mjs' || ext === 'js' ? 'javascript' : ext;
  
  let content = fs.readFileSync(file, 'utf-8');

  // Redact potential secret keys if any leaked into non-env files
  content = content.replace(/(eyJhbGciOi[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/g, '[REDACTED_JWT_TOKEN]');

  output += `\n### File: \`${rel}\`\n\n\`\`\`${lang}\n${content}\n\`\`\`\n\n---`;
}

fs.writeFileSync(outputFile, output, 'utf-8');
const stats = fs.statSync(outputFile);
console.log(`Successfully generated ${outputFile}`);
console.log(`Total files included: ${allFiles.length}`);
console.log(`Total file size: ${(stats.size / 1024).toFixed(2)} KB`);
