/* Stable slots: only combat copies and level-aware display resolve these upgrades. */
(function(root){
'use strict';
const small=.82,smallMed=1.15,medium=1.60,big=2.15,extreme=2.72;
const aoe=(power,element,type,crit=0)=>({power,element,type,crit,target:'all'});
const single=(power,element,type)=>({power,element,type,crit:0,target:'single'});
const rows={
 yusha:{
  1:{base:{desc:'自身の全能力20%上昇・被ダメージ10%軽減（3〜5ターン）。敵全体に光属性魔法小ダメージ。',added:aoe(small,'光','magic')}},
  2:{base:{attackElement:'雷',type:'magic',desc:'敵単体に雷属性魔法大ダメージ。さらに敵全体に雷属性魔法小ダメージ（基礎会心率20%）。自身にランダムな小バフ、敵全体にランダムな小デバフ。',added:aoe(small,'雷','magic',.20),exactPrimary:true}},
  3:{level:90,up:{name:'ネバー・エンディング・フレイム・MOB',desc:'敵全体に火属性魔法極大ダメージ。味方の残HPが少ないほど強化。さらに敵全体に光属性物理小〜中ダメージ。',added:aoe(smallMed,'光','physical')}}
 },
 pink:{
  1:{level:50,up:{name:'癒しのピンクボンボン・改',power:.26,cleanseCertain:true,desc:'味方全体のHPを中回復し、状態異常を解除する。'}},
  2:{base:{attackElement:'無',type:'physical',kind:'pinkCurrentGuard',desc:'敵全体に無属性物理中ダメージ。このターン、味方全体の被ダメージ20%軽減。'}},
  3:{level:70,base:{attackElement:'光',type:'physical',desc:'敵全体に光属性物理大ダメージ。味方全体の被ダメージ30%軽減（2ターン）。'},up:{name:'ピンク・キングダムソルジャー',power:extreme,desc:'敵全体に光属性物理極大ダメージ。味方全体の被ダメージ30%軽減（2ターン）。'}}
 },
 desert:{
  0:{level:50,up:{name:'デザートブラウニー・斬',crit:.60,desc:'自身のHPを小回復し、敵単体に地属性物理中ダメージ（基礎会心率60%）。'}},
  2:{level:70,up:{name:'サンドドラグーン・キング',desc:'敵全体に地属性魔法大ダメージとSPD小ダウン。さらに敵全体に闇属性魔法小〜中ダメージ。',added:aoe(smallMed,'闇','magic')}}
 },
 nyoro:{
  0:{level:50,up:{name:'ニョロ・マグマケロ',power:big,desc:'敵全体に火属性物理大ダメージ。10%でやけど。'}},
  1:{level:70,base:{attackElement:'火',type:'physical',desc:'敵全体に火属性物理大ダメージ。'},up:{name:'ヒノフルカヨウ・ノチ・スイヨウ',desc:'敵全体に火属性物理大ダメージ。さらに敵全体に火属性物理小ダメージ。',added:aoe(small,'火','physical')}},
  3:{level:90,up:{name:'マグケロキングダム・ゲコ',power:extreme,desc:'敵全体に火属性物理極大ダメージ。味方全体のDEFを小アップ。'}}
 },
 nekoku:{
  0:{level:60,up:{name:'ネコクージェット・ジェット',desc:'敵単体に必中の水属性物理中ダメージ。さらに同じ敵に水属性物理小〜中ダメージ。',added:single(smallMed,'水','physical')}},
  2:{level:80,up:{name:'ネムレナイヨル・クマノコ',desc:'敵単体に水属性魔法大ダメージ（50%で眠り）。さらに敵全体に水属性魔法中ダメージ。',added:aoe(medium,'水','magic'),deferSleep:true}}
 },
 jessie:{
  0:{level:50,up:{name:'サンダー・ロング・ロープ',desc:'敵単体に雷属性物理中ダメージ（10%でマヒ）。さらに敵全体に雷属性物理小ダメージ。',added:aoe(small,'雷','physical')}},
  1:{level:90,base:{name:'ジャスティス・スクリューブロー'},up:{name:'ジャスティス・コークスクリューブロー',power:extreme,desc:'敵全体に雷属性物理極大ダメージ。自身のSPDを小アップ。'}}
 },
 denden:{
  1:{level:50,up:{name:'イカシタイカヅチ・レア物',heal:.26,mpHeal:.18,desc:'味方全体のHP・MPを中回復し、DEFを小アップ。'}},
  2:{level:90,up:{name:'トリック・ザ・デーンデン',power:extreme,desc:'敵全体に雷属性物理極大ダメージ。10%でひるみ。'}}
 },
 money:{
  3:{level:90,up:{name:'レトロミラージュマニー・バスター',desc:'自身のHPを全回復。味方全体に攻撃1回無効のバリア。敵全体に光属性魔法大ダメージ。',added:aoe(big,'光','magic')}}
 },
 riro:{
  1:{level:80,up:{name:'タロコロ・アンド・リーロ',desc:'味方全体のHPを中回復し、状態異常を解除。さらに敵全体に闇属性物理中ダメージ。',added:aoe(medium,'闇','physical')}}
 },
 tetsu:{
  1:{level:50,up:{name:'モブテツ流茄子・両断',crit:1,forcedCrit:true,desc:'先制で敵単体に地属性物理大ダメージ。命中時は必ず会心。'}},
  2:{level:70,up:{name:'モブテツ横一文字',power:2.42,desc:'敵全体に地属性物理大〜極大ダメージ。50%でひるみ。'}}
 }
};
function resolve(id,slot,level,original){
 const row=rows[id]?.[slot];
 if(!row||!original)return original;
 return {...original,...row.base,...(row.level!==undefined&&level>=row.level?row.up:{})};
}
function list(p,level){return (p.ults||[]).map((u,i)=>resolve(p.id,i,level,u));}
function upgradesBetween(p,before,after){return Object.keys(rows[p.id]||{}).flatMap(i=>{
 const row=rows[p.id][i];return row.level>before&&row.level<=after&&p.ults?.[i]?[row.up.name]:[];
});}
root.MobUltimateRevisions=Object.freeze({resolve,list,upgradesBetween,rows});
})(typeof globalThis!=='undefined'?globalThis:window);
