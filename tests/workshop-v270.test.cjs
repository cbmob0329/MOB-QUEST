const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=process.env.MQ_TEST_ROOT||path.join(__dirname,'..');
const js=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const mark='/* MOB STORY v270 section 4:';
const ending='/* END MOB STORY v270 section 4 */';
const section=js.slice(js.indexOf(mark),js.indexOf(ending));
const ctx={
 renderEquipment(){},openWeaponPicker(){},openFigureChooseV220(){},
 MEDAL_SOCKETS_V256:{mainMedal:{host:'main'},subMedal:{host:'sub'}},
 weaponById(id){return id?{id,name:'品 '+id}:null}, armorById(){return null},
 activeSocketV256(eq,k){return eq[k]&&eq[this.MEDAL_SOCKETS_V256[k].host]&&!(k==='subMedal'&&eq.medals.includes(eq[k]));},
};
ctx.activeSocketV256=function(eq,k){return eq[k]&&eq[ctx.MEDAL_SOCKETS_V256[k].host]&&!(k==='subMedal'&&eq.medals.includes(eq[k]));};
vm.runInNewContext(section.replace(/\}\)\(\);\s*$/,'globalThis.parts={proposed,comparison,previewChanges,socketLabel,safeSrc};})();'),ctx);
const f=ctx.parts;
test('CSS and workshop split compile and execute in both canonical script contexts',()=>{
 assert.ok(html.includes('css/workshop-v270.css?v=270'));
 assert.equal(html.split(mark).length,2);
 assert.ok(html.includes(section.trim()));
 assert.ok(fs.readFileSync(path.join(root,'assets/workshop-v270.svg'),'utf8').includes('planks'));
});
test('gear preview clones the equipped medal array, does not mutate rank or sources',()=>{
 const prior={main:'sword',sub:null,medals:['one',null,null]};
 const after=f.proposed(prior,'medal',0,'two');
 assert.equal(prior.medals[0],'one');
 assert.equal(after.medals[0],'two');
 assert.equal(after.main,'sword');
});
test('removing the host pauses an attached medal, preserves it, and prints both impacts',()=>{
 const prior={main:'sword',mainMedal:'one',sub:null,medals:[null,null,null]};
 const after=f.proposed(prior,'main',0,null);
 const changes=f.previewChanges(prior,after,'main',0).join('\n');
 assert.match(changes,/メイン武器.*空き枠/);
 assert.match(changes,/メインメダル.*効果休止：武器未装備.*装着したまま/);
 assert.equal(after.mainMedal,'one');
});
test('adding the same ordinary equip medal can pause the weapon socket without losing it',()=>{
 const prior={main:null,sub:'sword',subMedal:'one',medals:[null,null,null]};
 const after=f.proposed(prior,'medal',0,'one');
 assert.match(f.previewChanges(prior,after,'medal',0).join('\n'),/副武器メダル.*同じモンスターメダル/);
 assert.equal(after.subMedal,'one');
});
test('stat changes communicate +, negative, and neutral without reliance on color',()=>{
 const x=f.comparison({atk:9,def:8,spd:7},{atk:11,def:4,spd:7});
 assert.match(x,/9 → 11.*\+2/);assert.match(x,/8 → 4.*-4/);assert.match(x,/7 → 7.*±0/);
 assert.match(x,/class="down"/);assert.match(x,/class="up"/);
});
test('illustrations use explicit canonical relative path and no arbitrary fallback',()=>{
 assert.equal(f.safeSrc('https://invalid.test/a.png'),'');
 assert.equal(f.safeSrc('fig/01.png'),'fig/01.png');
 assert.equal(f.safeSrc('play/01.png?mqv=1'),'play/01.png?mqv=1');
});
