const fs = require('fs');
const path = require('path');

// Target directory & flags parsing
const args = process.argv.slice(2);
const isFixMode = args.includes('--fix');
const customDir = args.find(arg => arg !== '--fix' && !arg.startsWith('--'));

let targetDir = process.cwd();

if (customDir && fs.existsSync(path.resolve(customDir))) {
  targetDir = path.resolve(customDir);
} else if (fs.existsSync(path.resolve(process.cwd(), 'src'))) {
  targetDir = path.resolve(process.cwd(), 'src');
} else if (fs.existsSync(path.resolve(__dirname, '..', '..', '..', 'src'))) {
  targetDir = path.resolve(__dirname, '..', '..', '..', 'src');
}

console.log(`=== UI/UX Micro-Token, Copy & Structural Linter (Auto-Fixer) ===`);
console.log(`Scanning Target: ${targetDir}`);
console.log(`Mode: ${isFixMode ? '🔧 AUTO-FIX ENABLED' : '🔍 AUDIT ONLY'}\n`);

const issueLog = [];
let fixedCount = 0;

// Dynamic /doc & design-memory.json Discovery (handles flexible filenames and live edits)
const projectRoot = process.cwd();
const docDirs = [path.join(projectRoot, 'doc'), path.join(projectRoot, 'docs')];
const discoveredDocFiles = [];
const allowedProjectHexes = new Set(['#fff', '#ffffff', '#000', '#000000']);

docDirs.forEach(dDir => {
  if (fs.existsSync(dDir) && fs.statSync(dDir).isDirectory()) {
    const files = fs.readdirSync(dDir);
    files.forEach(f => {
      const fullDocPath = path.join(dDir, f);
      if (fs.statSync(fullDocPath).isFile() && /\.(md|txt|json)$/i.test(f)) {
        discoveredDocFiles.push(path.relative(projectRoot, fullDocPath));
        const docContent = fs.readFileSync(fullDocPath, 'utf-8');
        const docHexes = docContent.match(/#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g) || [];
        docHexes.forEach(h => allowedProjectHexes.add(h.toLowerCase()));
      }
    });
  }
});

const memoryPath = path.join(projectRoot, 'design-memory.json');
if (fs.existsSync(memoryPath)) {
  try {
    const memContent = fs.readFileSync(memoryPath, 'utf-8');
    const memHexes = memContent.match(/#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g) || [];
    memHexes.forEach(h => allowedProjectHexes.add(h.toLowerCase()));
  } catch (_) {
    // Ignore malformed JSON during live edits
  }
}

if (discoveredDocFiles.length > 0) {
  console.log(`📄 Synced with ${discoveredDocFiles.length} live /doc file(s): ${discoveredDocFiles.join(', ')}`);
}

// Hex color to semantic Tailwind class mapping table for auto-fix
const hexToTailwindMap = {
  '#0d0d0d': 'neutral-950',
  '#000000': 'black',
  '#ffffff': 'white',
  '#111827': 'neutral-900',
  '#1f2937': 'neutral-800',
  '#374151': 'neutral-700',
  '#4b5563': 'neutral-600',
  '#6b7280': 'neutral-500',
  '#9ca3af': 'neutral-400',
  '#d1d5db': 'neutral-300',
  '#e5e7eb': 'neutral-200',
  '#f3f4f6': 'neutral-100',
  '#f9fafb': 'neutral-50',
  '#6366f1': 'indigo-500',
  '#4f46e5': 'indigo-600',
  '#3b82f6': 'blue-500',
  '#22c55e': 'emerald-500',
  '#ef4444': 'rose-500',
  '#f59e0b': 'amber-500'
};

// Banned AI clichés & fake placeholder copy
const bannedCopyRegex = /\b(lorem ipsum dolor|delve into|seamless experience|revolutionize your|unleash the power|elevate your digital|acme corp)\b/i;

function scanAndFixFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  let newContent = content;
  const lines = content.split('\n');
  const relativePath = path.relative(process.cwd(), filePath);
  let fileModified = false;

  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // 1. Hardcoded Hex Colors Audit & Fix (3, 6, or 8 hex digits)
    const hexRegex = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
    let match;
    while ((match = hexRegex.exec(line)) !== null) {
      const hex = match[0];
      const lowerHex = hex.toLowerCase();
      const isCssVar = /--[\w-]+\s*:\s*/.test(line);
      const isCssFile = filePath.endsWith('.css');

      if (!isCssFile && !isCssVar && !allowedProjectHexes.has(lowerHex)) {
        issueLog.push({
          file: relativePath,
          line: lineNum,
          type: 'HARDCODED_COLOR',
          detail: `Found unapproved hardcoded color '${hex}'.`,
          severity: 'Critical'
        });

        // Auto-Fix implementation
        if (isFixMode && hexToTailwindMap[lowerHex]) {
          const replacement = hexToTailwindMap[lowerHex];
          newContent = newContent.replace(hex, replacement);
          fileModified = true;
          fixedCount++;
        }
      }
    }

    // 2. Micro-check: Missing alt on <img> tags Audit & Fix
    if (/<img\s+[^>]*>/i.test(line) && !/alt\s*=/i.test(line)) {
      issueLog.push({
        file: relativePath,
        line: lineNum,
        type: 'MISSING_ALT_TEXT',
        detail: `Found <img> tag missing required 'alt' attribute.`,
        severity: 'Critical'
      });

      if (isFixMode) {
        newContent = newContent.replace(/<img\s+/i, '<img alt="" ');
        fileModified = true;
        fixedCount++;
      }
    }

    // 3. Micro-check: Unsafe Z-index
    if (/z-\[(\d{3,})\]/i.test(line)) {
      issueLog.push({
        file: relativePath,
        line: lineNum,
        type: 'UNSAFE_Z_INDEX',
        detail: `Found arbitrary high z-index. Use z-10, z-20, z-30, z-50.`,
        severity: 'Medium'
      });
    }

    // 4. Superpower Check: Banned AI Cliché & Placeholder Copy Detector
    if (!filePath.endsWith('.css') && bannedCopyRegex.test(line)) {
      const clicheMatch = line.match(bannedCopyRegex)[0];
      issueLog.push({
        file: relativePath,
        line: lineNum,
        type: 'BANNED_AI_CLICHE',
        detail: `Found banned placeholder/AI cliché copy '${clicheMatch}'. Use grounded domain copy or /doc content.`,
        severity: 'Critical'
      });
    }

    // 5. Superpower Check: Static Pill-Sandwich Anti-Pattern Detector
    if (/<span[^>]*rounded-full[^>]*>.*<\/span>\s*<span[^>]*rounded-full[^>]*>/i.test(line)) {
      issueLog.push({
        file: relativePath,
        line: lineNum,
        type: 'STATIC_PILL_SANDWICH',
        detail: `Found adjacent static rounded-full pill tags on a single line. Render static metadata as unboxed inline text separated by '·'.`,
        severity: 'High'
      });
    }
  });

  if (isFixMode && fileModified) {
    fs.writeFileSync(filePath, newContent, 'utf-8');
  }
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist') {
        walkDir(fullPath);
      }
    } else if (/\.(tsx|jsx|ts|js|css)$/.test(file)) {
      scanAndFixFile(fullPath);
    }
  });
}

walkDir(targetDir);

console.log(`Scan completed.`);
if (issueLog.length === 0) {
  console.log('✅ All UI/UX micro-token, copy truthfulness, and accessibility checks passed!');
} else {
  console.log(`Found ${issueLog.length} token/copy/a11y items.`);
  issueLog.forEach(item => {
    console.log(`  [${item.severity}] ${item.type} at ${item.file}:${item.line} — ${item.detail}`);
  });
  if (isFixMode) {
    console.log(`🔧 AUTO-FIX COMPLETED: Successfully fixed ${fixedCount} issue(s) automatically!\n`);
  } else {
    console.log(`Tip: Run with '--fix' flag to automatically resolve hardcoded tokens and missing attributes.\n`);
  }
}

