const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const js=readFileSync(path.join(root,'js/game.js'),'utf8'),html=readFileSync(path.join(root,'index.html'),'utf8');
const block=(source)=>source.slice(source.indexOf('function installRuralGuardianAwakening('),source.indexOf('async function checkBattleHpDialogue(){'));
assert.equal(block(js),block(html));
for(const source of [js,html]){
 const chaser=source.match(/\{id:'sq-neon-chaser-neo',.*?forceActionCount:true/)[0];
 assert.match(chaser,/image:'spenemy\/012.png'/);assert.match(chaser,/preemptive:true,actionCount:2/);
 assert.match(source,/id:'sq-mini-guardian2',[^\n]+image:'spenemy\/011.png'/);
 assert.match(source,/\['show',\['sq-neon-chaser-neo','sq-neon-chaser-neo'\]\]/);
 assert.equal((source.match(/const combinedReduction=guardianAwakenedReduction/g)||[]).length,2);
 assert.match(source,/await applyRoundDots\(\);await checkBattleHpDialogue\(\)/);
 assert.match(source,/installRuralGuardianAwakening\(state.battle\);/);
}
const log=[],st={};
const ctx={state:st,window:{matchMedia:()=>({matches:false})},document:{createElement:()=>({style:{},setAttribute(){},remove(){log.push('ring removed');}})},clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),enemyStoryCutin:async(e,t)=>log.push([e.name,t,e.image]),allyStoryCutin:async(id,t)=>log.push([id,t]),preloadAsset:async a=>log.push(['preloaded',a]),$:()=>({append(){log.push('ring');}}),enemyVisual:()=>({animate:()=>({finished:Promise.resolve(log.push('animation'))})}),enemyTargetPoint:()=>({left:'50%',top:'43%'}),renderBattle:()=>log.push('render'),fx:()=>log.push('impact')};
vm.createContext(ctx);vm.runInContext(block(js),ctx);
const keys=['maxHp','atk','mag','def','res','spd'];
function setup(override={}, mode='adventure', id='boss-guardian'){
 const e={id,uid:'same',name:'モブガーディアン',image:'boss/05.png',hp:1000,maxHp:1000,atk:80,mag:70,def:60,res:120,spd:110};
 const b={mode,config:{storyWorldId:'rural',storyAreaIndex:3,bossBattle:true,...override},enemies:[e],finished:false};
 st.battle=b;ctx.installRuralGuardianAwakening(b);return [b,e];
}
(async()=>{
 let [b,e]=setup();const stats=keys.map(k=>e[k]);e.hp=501;await ctx.playRuralGuardianAwakening(b);assert.equal(log.length,0);
 e.hp=500;await ctx.playRuralGuardianAwakening(b);
 assert.equal(JSON.stringify(log.filter(Array.isArray)),JSON.stringify([['モブガーディアン','ガオォォォ！！','boss/05.png'],['preloaded','boss/06.png'],['desert','覚醒した・・！'],['denden','気をつけるでやんす！']]));
 assert.equal(log.filter(x=>x==='animation').length,2);assert.ok(log.includes('ring removed'));assert.equal(e.hp,500);assert.deepEqual(keys.map(k=>e[k]),stats.map(x=>Math.round(x*1.1)));assert.equal(e.image,'boss/06.png');assert.equal(e.uid,'same');assert.equal(e.id,'boss-guardian');assert.equal(ctx.guardianAwakenedReduction(e,0),.05);assert.equal(ctx.guardianAwakenedReduction(e,.20),.25);
 const n=log.length;await ctx.playRuralGuardianAwakening(b);assert.equal(log.length,n);assert.equal(e.maxHp,1100);e.hp=0;assert.equal(e.hp,0);
 [b,e]=setup();e.hp=0;assert.equal(e.hp,1);e.hp=-40;assert.equal(e.hp,1);await ctx.playRuralGuardianAwakening(b);assert.equal(e.hp,1);e.hp=0;assert.equal(e.hp,0);
 for(const args of [[{},'training'],[{storyWorldId:'rural2'}],[{storyAreaIndex:2}],[{},'adventure','sq-mini-guardian2']]){[b,e]=setup(...args);e.hp=0;assert.equal(e.hp,0);assert.equal(e.ruralAwakening,undefined);}
 console.log('PASS source+inline same patch; two red claw reveal and encounter references; exact HP crossing; two animations; 6 stats; 5/25% reduction; source art; single use; no healing even overkill; unrelated AREA/mode/mini unaffected');
})().catch(e=>{console.error(e);process.exitCode=1});
