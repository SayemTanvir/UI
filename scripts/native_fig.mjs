// Optional local .fig export, without a Figma account or network requests.
// Run export_design.py first. Install the pinned dependency as described in README.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { placeDSSLayouts } from '../design/prototype/import-river.js';

const root = new URL('../', import.meta.url);
const proof = new URL('tmp/native-fig/', root);
const resolve = createRequire(new URL('package.json', proof)).resolve;
const load = name => import(pathToFileURL(resolve('@open-pencil/' + name)));
const { SceneGraph } = await load('scene-graph');
const { FigmaAPI } = await load('core/figma-api');
const { fontManager } = await load('core/text');
const { headlessRenderer, headlessRenderNodes } = await load('core/io/formats/raster');
const { exportFigFile, parseFigFile } = await load('core/io/formats/fig');
const { loadSVGStyles } = await load('core/io/formats/svg');

// Read only the serialized data at the beginning of the desktop import package.
const bundle = await readFile(new URL('output/Design-files/code.js',root), 'utf8');
const header = 'const design = ';
assert(bundle.startsWith(header));
const data = JSON.parse(bundle.slice(header.length, bundle.search(/;\r?\n/)));
assert.equal(data.screens.length, 4);
await mkdir(proof, {recursive:true});
const family = 'Noto Sans Bengali';
const styles = ['Regular','Medium','SemiBold','Bold'];
const font = await readFile(new URL('design/assets/NotoSansBengali.ttf', root));
const faces = styles.map((style,i) => ({style,weight:400+i*100,italic:false}));
fontManager.setOnlineFontProviders([]);
fontManager.setHostFontCatalog([{family,faces}]);
for (const style of styles) await fontManager.markLoaded(family, style, new Uint8Array(font).buffer, 'local');
await loadSVGStyles();

const graph = new SceneGraph();
const api = new FigmaAPI(graph);
api.setRenderer(await headlessRenderer());
const blank = api.currentPage;
assert.equal(blank.children.length, 0);
const {skipped} = await placeDSSLayouts(api, data);
assert.deepEqual(skipped, []);
blank.remove(); // The default empty page of this newly constructed local document.
const bytes = await exportFigFile(graph, {
  documentName:'DSS Citizen Services', renderHeadlessThumbnail:true
});
const copy = await parseFigFile(new Uint8Array(bytes).buffer);
const [page] = copy.getPages();
assert.equal(copy.getPages().length, 1);
assert.equal(page.childIds.length, 4);
assert.equal(copy.images.size, Object.keys(data.images).length);
function *walk(node, children) {
  yield node;
  for (const child of children(node)) yield* walk(child, children);
}
const previews=[];
let count=0, vectors=0;
for (const [i,id] of page.childIds.entries()) {
  const frame = copy.getNode(id);
  const source = data.screens[i];
  assert.equal(frame.type, 'FRAME');
  assert.equal(frame.name, source.name);
  assert(Math.abs(frame.width-source.w)<1 && Math.abs(frame.height-source.h)<1);
  const layers = [...walk(frame, node=>node.childIds.map(child=>copy.getNode(child)))];
  const texts = layers.filter(n=>n.type==='TEXT');
  const expected = [...walk(source, x=>x.children||[])].filter(x=>x.v).map(x=>x.v);
  assert.deepEqual(texts.map(n=>n.text).sort(),expected.sort());
  assert(texts.every(n=>n.fontFamily===family && n.fontSize>=8));
  const paths=layers.filter(n=>n.type==='VECTOR').length;
  assert(paths>10);
  count+=texts.length;
  vectors+=paths;
  const proofBytes=await headlessRenderNodes(copy,page.id,[id],{scale:i%2?1:.65});
  assert(proofBytes?.length>10000);
  const pdfProof = await readFile(new URL('tmp/river/proof'+(i+1)+'.png',root));
  previews.push([Buffer.from(proofBytes).toString('base64'),pdfProof.toString('base64')]);
  await writeFile(new URL(frame.name+'.png',proof),proofBytes);
  console.log(frame.name,frame.width,frame.height,texts.length,'editable text layers,',paths,'vectors');
}
await writeFile(new URL('output/DSS-Citizen-Services.fig',root),bytes);
console.log('Local OpenPencil round trip verified',count,'texts,',vectors,'vectors,',copy.images.size,'images');

const template=await readFile(new URL('scripts/submission.html',root),'utf8');
await writeFile(new URL('output/DSS-Submission.html',root),template
  .replace('{{COUNT}}',String(count))
  .replace('{{IMAGES}}',String(copy.images.size))
  .replace('{{PREVIEWS}}',JSON.stringify(previews)));
