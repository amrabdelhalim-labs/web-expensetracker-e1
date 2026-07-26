import { spawnSync } from "node:child_process";

const result = spawnSync("npm", ["audit", "--omit=dev", "--json"], {
  encoding: "utf8",
});

if (!result.stdout) {
  console.error("npm audit did not return JSON output.");
  process.exit(1);
}

const audit = JSON.parse(result.stdout);
const vulnerabilities = audit.vulnerabilities ?? {};
const packageNames = Object.keys(vulnerabilities).sort();

if (packageNames.length === 0) {
  console.log("Production audit passed with no findings.");
  process.exit(0);
}

const expectedPackages = ["next", "sharp"];
const hasOnlyAcceptedPackages =
  packageNames.length === expectedPackages.length &&
  packageNames.every((name, index) => name === expectedPackages[index]);

const sharpAdvisories = (vulnerabilities.sharp?.via ?? []).filter(
  (entry) => typeof entry === "object",
);
const hasAcceptedSharpAdvisory = sharpAdvisories.some(
  (entry) => entry.url === "https://github.com/advisories/GHSA-f88m-g3jw-g9cj",
);
const nextOnlyReferencesSharp =
  Array.isArray(vulnerabilities.next?.via) &&
  vulnerabilities.next.via.length === 1 &&
  vulnerabilities.next.via[0] === "sharp";

if (
  !hasOnlyAcceptedPackages ||
  !hasAcceptedSharpAdvisory ||
  !nextOnlyReferencesSharp
) {
  console.error(
    `Unexpected production audit findings: ${packageNames.join(", ")}`,
  );
  process.exit(1);
}

console.log(
  "Production audit contains only the formally accepted Sharp/libvips advisory and its Next.js parent entry.",
);
