// One-shot patcher: normalise path separators in the twenty-sdk bundles
// so they produce POSIX-style paths on Windows. Idempotent.
const fs = require("fs");
const path = require("path");

const targets = [
  path.join(__dirname, "node_modules/twenty-sdk/dist/login-oauth-BRpqOH2x.mjs"),
  path.join(__dirname, "node_modules/twenty-sdk/dist/login-oauth-0T8eWvyh.js"),
];

// Each patch is { from, to }. A patch whose `from` is already absent is skipped.
const patchesByFile = {
  "login-oauth-BRpqOH2x.mjs": [
    // FrontComponents case
    ["l = s(e, r), u = {", "l = s(e, r).replace(/\\\\/g, '/'), u = {"],
    // PublicAssets case (single line)
    ["let n = s(e, t);\n\t\ty.push({", "let n = s(e, t).replace(/\\\\/g, '/');\n\t\ty.push({"],
    // RN function file upload builtPath
    ["let s = o(P, a), c = o(e, s);", "let s = o(P, a).replace(/\\\\/g, '/'), c = o(e, s).replace(/\\\\/g, '/');"],
    // pm function (esbuild onFileBuilt) builtPath
    ["c = n.relative(t, o),", "c = n.relative(t, o).replace(/\\\\/g, '/'),"],
    // SI.uploadFile builtHandlerPath
    ["let r = s(P, e);", "let r = s(P, e).replace(/\\\\/g, '/');"],
    // Logic function sourceHandlerPath / builtHandlerPath (single line)
    ["sourceHandlerPath: u,\n\t\t\t\t\tbuiltHandlerPath: u.replace(/\\.tsx?$/, \".mjs\"),",
     "sourceHandlerPath: u.replace(/\\\\/g, '/'),\n\t\t\t\t\tbuiltHandlerPath: u.replace(/\\\\/g, '/').replace(/\\.tsx?$/, \".mjs\"),"],
  ],
  "login-oauth-0T8eWvyh.js": [
    ["s=(0,t.relative)(e,_)", 's=(0,t.relative)(e,_).replace(/\\\\/g,"/")'],
    ["r=(0,t.relative)(e,n)", 'r=(0,t.relative)(e,n).replace(/\\\\/g,"/")'],
    ["c=(0,t.join)(D,s)", 'c=(0,t.join)(D,s).replace(/\\\\/g,"/")'],
    // pm-equivalent: u = t.default.relative(n, c)
    ["u=t.default.relative(n,c)", 'u=t.default.relative(n,c).replace(/\\\\/g,"/")'],
    // SI.uploadFile builtHandlerPath
    ["r=(0,t.relative)(D,e)", 'r=(0,t.relative)(D,e).replace(/\\\\/g,"/")'],
    // Logic function sourceHandlerPath / builtHandlerPath (single line)
    ["sourceHandlerPath:c,builtHandlerPath:c.replace(/\\.tsx?$/,`.mjs`)",
     'sourceHandlerPath:c.replace(/\\\\/g,"/"),builtHandlerPath:c.replace(/\\\\/g,"/").replace(/\\.tsx?$/,`.mjs`)'],
  ],
};

let totalPatched = 0;
let totalSkipped = 0;
for (const file of targets) {
  const name = path.basename(file);
  const patches = patchesByFile[name];
  if (!patches) {
    console.error("No patches defined for", name);
    process.exit(1);
  }
  let src = fs.readFileSync(file, "utf8");
  for (const [from, to] of patches) {
    const matches = src.split(from).length - 1;
    if (matches === 0) {
      console.log(`[${name}] skip:`, from.slice(0, 60).replace(/\n/g, "\\n"));
      totalSkipped++;
      continue;
    }
    if (matches > 1) {
      console.error("Pattern not unique in", name, "→", from.slice(0, 60));
      process.exit(1);
    }
    src = src.replace(from, to);
    console.log(`[${name}] patched:`, from.slice(0, 60).replace(/\n/g, "\\n"));
    totalPatched++;
  }
  fs.writeFileSync(file, src, "utf8");
}

console.log(`\nDone — ${totalPatched} patched, ${totalSkipped} already-done, across ${targets.length} file(s).`);
