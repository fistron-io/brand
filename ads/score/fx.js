// The cut's effects alone, without its music, as a WAV at their own level.
//   node ads/score/fx.js film|retry|role [role id] <out.wav>
const fs = require("fs"), vm = require("vm"), path = require("path");
const ads = path.resolve(__dirname, "..");
// cues() of cuts.js needs only the cut's constants, so it runs here without a browser
const src = fs.readFileSync(path.join(ads, "cuts.js"), "utf8");
const code = src.match(/const ENDING[\s\S]*?const ROLE = [^\n]*\n/)[0] + "const FPS=30;\n" + src.match(/function cues\(kind, id, style = MUSIC\) \{[\s\S]*?\n  \}\n/)[0] +
  "\nout={cues,len:{film:CUT.end/30,retry:TEASER/30,role:ROLE.end/30}};";
const ctx = { out: null };
vm.runInNewContext(code, ctx);
const { wav } = require(path.join(ads, "cuts-sound"));
const args = process.argv.slice(2), out = args.pop(), [kind, id] = args;
fs.writeFileSync(out, wav(ctx.out.cues(kind, id).filter(([name]) => name !== "music"), ctx.out.len[kind]));
