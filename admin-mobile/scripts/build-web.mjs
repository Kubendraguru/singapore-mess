import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distDir = path.join(root, "dist");
const iconSrc = path.join(root, "assets", "icon.png");
const appleIconDest = path.join(distDir, "apple-touch-icon.png");
const htmlPath = path.join(distDir, "index.html");

if (fs.existsSync(iconSrc) && fs.existsSync(distDir)) {
  fs.copyFileSync(iconSrc, appleIconDest);
}

if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, "utf8");
  const iosMeta = `
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Singapore Mess" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />`;

  html = html.replace(
    'content="width=device-width, initial-scale=1, shrink-to-fit=no"',
    'content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"'
  );
  if (!html.includes("apple-touch-icon")) {
    html = html.replace("</head>", `${iosMeta}\n</head>`);
  }
  fs.writeFileSync(htmlPath, html, "utf8");
  console.log("Injected iOS PWA icon & standalone metadata into dist/index.html");
}
