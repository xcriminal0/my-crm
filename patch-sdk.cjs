// One-shot patcher: fix Windows backslash paths in two twenty-sdk bundles.
// Idempotent — safe to run multiple times.
const fs = require("fs");
const path = require("path");

const targets = [
  path.join(__dirname, "node_modules/twenty-sdk/dist/login-oauth-BRpqOH2x.mjs"),
  path.join(__dirname, "node_modules/twenty-sdk/dist/login-oauth-0T8eWvyh.js"),
];

const patchesByFile = {
  // First bundle (BRpqOH2x.mjs) — patterns use `s` for path.relative, `o` for path.join, `n` for path module (re-imported).
  "login-oauth-BRpqOH2x.mjs": [
    // FrontComponents case: `l = s(e, r)` (s = path.relative)
    { from: "l = s(e, r), u = {", to: 'l = s(e, r).replace(/\\\\/g, "/"), u = {' },
    // PublicAssets case: `let n = s(e, t);` (s = path.relative)
    {
      from: "let n = s(e, t);\n\t\ty.push({\n\t\t\tfilePath: n,",
      to: 'let n = s(e, t).replace(/\\\\/g, "/");\n\t\ty.push({\n\t\t\tfilePath: n,',
    },
    // RN function file upload builtPath: `let s = o(P, a), c = o(e, s);` (o = path.join)
    {
      from: "let s = o(P, a), c = o(e, s);",
      to: 'let s = o(P, a).replace(/\\\\/g, "/"), c = o(e, s).replace(/\\\\/g, "/");',
    },
    // pm function (esbuild onFileBuilt) builtPath: `c = n.relative(t, o),` (n = path module)
    {
      from: "c = n.relative(t, o),",
      to: 'c = n.relative(t, o).replace(/\\\\/g, "/"),',
    },
    // SI.uploadFile builtHandlerPath: `let r = s(P, e);` (s = path.relative, P = output dir)
    { from: "let r = s(P, e);", to: 'let r = s(P, e).replace(/\\\\/g, "/");' },
    // Logic function source/builtHandlerPath: `sourceHandlerPath: u, builtHandlerPath: u.replace(/\.tsx?$/, ".mjs"),`
    { from: "sourceHandlerPath: u,\n\t\t\t\t\tbuiltHandlerPath: u.replace(/\\.tsx\\?\\$/, \".mjs\"),", to: 'sourceHandlerPath: u.replace(/\\\\/g, "/"),\n\t\t\t\t\tbuiltHandlerPath: u.replace(/\\\\/g, "/").replace(/\\.tsx\\?$/, ".mjs"),' },
  ],
  // Second bundle (0T8eWvyh.js) — single `t` is the path module, accessed as `t.default.relative` or `(0,t.relative)`.
  "login-oauth-0T8eWvyh.js": [
    { from: "s=(0,t.relative)(e,_)", to: 's=(0,t.relative)(e,_).replace(/\\\\/g,"/")' },
    { from: "r=(0,t.relative)(e,n)", to: 'r=(0,t.relative)(e,n).replace(/\\\\/g,"/")' },
    { from: "c=(0,t.join)(D,s)", to: 'c=(0,t.join)(D,s).replace(/\\\\/g,"/")' },
    // pm-equivalent: u = t.default.relative(n, c) — front component builtPath
    { from: "u=t.default.relative(n,c)", to: 'u=t.default.relative(n,c).replace(/\\\\/g,"/")' },
    // SI.uploadFile builtHandlerPath: `r=(0,t.relative)(D,e)`
    { from: "r=(0,t.relative)(D,e)", to: 'r=(0,t.relative)(D,e).replace(/\\\\/g,"/")' },
    // Logic function source/builtHandlerPath: `sourceHandlerPath:c,builtHandlerPath:c.replace(/\.tsx?$/,`  (use literal backslash in regex)
    { from: "sourceHandlerPath:c,builtHandlerPath:c.replace(/\\.tsx?$/,`.mjs`)", to: 'sourceHandlerPath:c.replace(/\\\\/g,"/"),builtHandlerPath:c.replace(/\\\\/g,"/").replace(/\\.tsx?$/,`.mjs`)' },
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
  for (const { from, to } of patches) {
    const matches = src.split(from).length - 1;
    if (matches === 0) {
      console.log(`[${name}] skip (already patched or pattern absent):`, from.slice(0, 60));
      totalSkipped++;
      continue;
    }
    if (matches > 1) {
      console.error("Pattern not unique in", name, "→", from, "matched", matches, "times");
      process.exit(1);
    }
    src = src.replace(from, to);
    console.log(`[${name}] patched:`, from.slice(0, 60));
    totalPatched++;
  }
  fs.writeFileSync(file, src, "utf8");
}

console.log(`\nDone — ${totalPatched} patched, ${totalSkipped} already-done, across ${targets.length} file(s).`);
