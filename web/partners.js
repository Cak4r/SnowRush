/* Regional travelling companions, facing -Z. Each gait has its own moving roots. */
const AlpineFriends=((A)=>{
  const {Batch:B,group,PI,twinkle,blink,star,navy,ink,mint,gold,white,snow,red}=A;
  const sides=[-1,1],cream='#fff0ce',cocoa='#844336',coal='#222348';
  const merge=(node,b,name,x,y,z)=>b.bake(node,name,x,y,z);
  function fourLegs(id){
    const wolf=id===6,deer=id===7,panda=id===8,alp=id===9,redFox=id===14;
    const root=group(null,['Frost','Jingle','Sprout','Mallow','','','','','Maple'][id-6]);
    const body=group(root,'Shoulder joint',0,0,deer?-2.45:0);
    const b=new B(),h=new B(),legs=[];
    const main=wolf?'#88b9dc':deer?'#c86e36':panda?'#effbff':alp?'#fff0db':'#f47633';
    const dark=wolf?'#3a557e':deer?'#774029':panda?'#242843':alp?'#d7956e':'#723430';
    const trim=deer?red:panda?'#16b992':alp?'#ee6293':'#ffb22c';
    const long=alp?1.87:deer?1.53:wolf?1.27:panda?1.38:1.043;
    b.oval(0,.799,.093,.62,.561,.994,main,.032,0,0,18);
    b.oval(0,.617,-.043,.579,.369,.83,panda?white:cream);
    b.oval(0,1.18,.161,.524,.158,.565,dark);
    b.oval(0,1.252,.133,.512,.097,.485,trim);
    for(const s of sides){
      b.oval(.488*s,1.012,.257,.108,.242,.409,trim,.028,-s*.129,-s*.29,14);
      b.oval(.52*s,.96,.297,.103,.162,.306,dark,.021,0,-s*.186,12);
      b.oval(.511*s,.945,.527,.068,.064,.061,gold,0,0,0,9);
      b.curve([[s*.493,1.155,.337],[s*.442,1.174,.609],[s*.319,1.151,.786],[s*.091,1.132,.861]],.035,trim,7);
      if(wolf||redFox)for(let i=0;i<3;i++)b.oval(.566*s,.699,.24+.158*i,.064,.106,.053,i%2?cream:dark,.347,s*.338,0,9);
      if(deer)for(let i=0;i<5;i++)b.oval(.551*s,.892-.083*(i%2),.113+.121*i,.042,.056,.054,cream,0,0,0,9);
    }
    if(alp||deer)b.pill([0,.876,-.544],[0,long-.108,-.853],.362,main,.314);
    if(panda)b.oval(0,.969,-.36,.677,.451,.449,dark);
    for(let s of sides)for(let f of [-1,1]){
      const a=new B();a.pill([0,.023,0],[0,-.399,.095*f],.229,panda?dark:main,.154);
      a.oval(0,-.563,.024*f,.185,.176,.246,dark);
      if(wolf||alp)a.oval(0,-.589,.043*f,.182,.099,.239,white);
      a.rod([0,-.415,.085*f],[0,-.466,.055*f],.159,trim,.166);
      if(!deer)for(const k of [-1,0,1])a.oval(.094*k,-.586,.024*f-.184,.053,.054,.071,panda?'#686286':wolf?'#c5edfc':cream,0,.051*k,0,8);
      else a.rod([0,-.516,.039*f],[0,-.609,.021*f],.183,'#62334a',.181,9);
      const l=merge(body,a,'Paw',s*.387,.746,f*.534+.094);l.userData.phase=s*f;legs.push(l);
    }
    const tail=new B();
    if(wolf||redFox){
      tail.oval(0,.187,.536,.276,.268,.726,main,-.41);
      tail.oval(0,.392,.973,.221,.228,.342,cream,-.398);
      if(redFox)for(let j=0;j<3;j++)tail.rod([0,.035+.099*j,.304+.201*j],[0,.086+.092*j,.418+.207*j],.267,dark,.269);
    }else tail.oval(0,0,.092,.196,.185,.212,panda?dark:cream);
    const brush=tail.bake(body,'Tail',0,.81,.812);
    if(alp)for(let k=0;k<15;k++){
      const a=k*PI*2/15;
      b.oval(.472*Math.cos(a),.973,.129+.734*Math.sin(a),.208,.241,.236,k%2?main:cream,0,0,0,10);
    }
    h.oval(0,.038,0,.663,.603,.558,main,0,0,0,24);
    h.oval(0,-.168,-.387,.539,.33,.27,cream,0,0,0,18);
    for(const s of sides){
      if(panda||alp||deer){
        h.oval(.492*s,.472,.004,alp?.158:.2,alp?.341:.21,.145,dark,0,0,-s*(alp?.341:.89));
        h.oval(.509*s,.483,-.088,.116,alp?.24:.123,.081,'#ffad97',0,0,-s*(alp?.341:.89));
      }else{
        h.rod([s*.404,.364,0],[s*.58,.925,.13],.238,dark,.022,10);
        h.rod([s*.421,.423,-.119],[s*.563,.815,.016],.141,'#fba693',.008);
        h.oval(.491*s,-.049,-.276,.212,.203,.173,cream,0,0,-s*.15);
        h.oval(.252*s,.234,-.455,.14,.04,.022,cream,0,-s*.56,s*.051);
      }
      if(panda)h.oval(.264*s,.026,-.491,.214,.223,.064,dark,0,-s*.32,s*.39);
      if(deer){
        h.pill([s*.261,.452,.073],[s*.592,.99,.071],.075,'#774134',.056,9);
        h.pill([s*.44,.74,.084],[s*.756,.801,.071],.068,cocoa,.056,8);
        h.pill([s*.388,.677,.073],[s*.329,1.06,.155],.062,cocoa,.043,9);
        b.rod([s*.299,.71,.309],[s*.558,.313,1.695],.034,'#ab6548');
      }
      h.oval(.395*s,-.126,-.585,.089,.051,.029,'#fa8775',0,-s*.59);
      h.curve([[0,-.198,-.653],[s*.07,-.247,-.66],[s*.132,-.214,-.646]],.013,'#693728');
    }
    if(alp)for(let j=-2;j<=2;j++)h.oval(j*.17,.46-.025*j*j,-.254,.166,.201,.161,white,0,0,j*.192);
    if(panda)h.oval(.018,.618,.029,.212,.071,.086,'#5dd488',0,0,-.423);
    h.oval(0,-.123,-.647,deer?.171:.11,deer?.142:.069,.085,deer?'#ff6549':ink);
    h.oval(-.025,-.094,-.724,.026,.016,.009,white);
    h.oval(0,-.376,.067,.594,.15,.571,trim);
    h.oval(0,-.507,-.366,.113,.129,.126,gold);
    for(let k=0;k<10;k++){
      const a=k*.628;
      h.oval(.565*Math.sin(a),-.367,.063+.554*Math.cos(a),.052,.048,.049,k%2?gold:cream,0,0,0,8);
      if(alp)h.oval(.522*Math.sin(a),.239,.048+.447*Math.cos(a),.139,.186,.138,cream,.046,a,.13,10);
    }
    if(wolf||redFox){
      h.oval(0,.203,-.512,.071,.144,.04,cream,0,0,0,12);
      for(const s of sides)for(let k=0;k<3;k++)
        h.oval((.501+.037*k)*s,-.067-k*.061,-.303+.086*k,.148,.064,.096,cream,.047,s*.387,-s*.199,10);
    }
    if(panda){
      h.oval(-.109,.598,.023,.204,.047,.072,'#52b885',0,-.351,.44,11);
      h.rod([.152,-.21,-.687],[.571,-.109,-.799],.026,'#358750');
      h.oval(.394,-.124,-.759,.192,.036,.052,'#8bdc49',0,.017,.53,11);
    }
    if(deer){
      for(const s of sides){
        h.oval(s*.586,.979,.059,.081,.088,.099,'#ffbe3c',0,0,0,8);
        h.oval(s*.767,.803,.072,.072,.066,.071,'#ffe488',0,0,0,8);
      }
      for(let j=0;j<5;j++)h.oval(.023*j-.046,.466,-.287,.115,.117,.152,'#844433',.395,.16*j,.09,10);
    }
    h.ring(0,-.507,-.366,.116,.016,'#ffe779',PI/2);
    const head=h.bake(body,'Head',0,long,-.817);twinkle(head,.249,.037,panda?-.553:-.504,panda?1.215:1.064,'cocoa');
    b.bake(body,'Fur and saddle');
    if(deer){
      const s=new B();
      s.box(0,.262,.04,1.488,.238,2.282,red,0,0,0,.109);
      s.box(0,.423,.04,1.179,.18,1.97,'#7f1e32',0,0,0,.084);
      s.box(0,.649,1.026,1.431,.893,.171,red,.22,0,0,.077);
      s.box(0,1.046,1.113,1.486,.116,.22,gold,.22,0,0,.056);
      s.oval(0,.693,1.139,.206,.218,.057,'#973338',.209);
      star(s,0,.711,1.213,.174,'#ffeb7d');
      for(const d of sides){
        s.box(.536*d,.631,1.132,.122,.539,.12,'#d23333',.221,0,0,.041);
        s.oval(.551*d,.767,1.246,.124,.129,.1,gold,0,0,0,12);
        s.ring(.551*d,.771,1.247,.127,.018,cream,PI/2);
        s.box(.554*d,.605,1.308,.047,.17,.051,red);
      }
      for(let side of sides){
        s.box(.587*side,.092,0,.14,.132,2.49,gold,0,0,0,.062);
        s.box(.587*side,.194,-1.276,.132,.136,.369,gold,.702,0,0,.06);
        s.box(.704*side,.498,.107,.144,.424,1.89,'#f04437',0,0,0,.07);
        s.box(.704*side,.719,.107,.155,.083,1.89,gold,0,0,0,.036);
      }
      s.bake(root,'Bell sleigh');
    }
    if(redFox)body.scale.setScalar(.787);
    root.parts={body,head,tail:brush,legs,long};return root;
  }
  function flyer(id){
    const isBat=id===13,kite=id===11;
    const g=group(null,isBat?'Echo':kite?'Swallow kite':'Lotus crane'),b=new B(),h=new B(),wings=[];
    if(kite){
      for(let s of sides){
        b.face([0,.26,-1.41],[2.195*s,.139,-.213],[0,.084,.984],s===1?red:'#fac627');
        b.face([0,.339,-1.201],[s*1.549,.239,-.21],[0,.166,.69],s===1?'#26c2bc':'#fce2ab');
        b.pill([0,.259,-1.414],[s*2.193,.139,-.216],.038,navy,.033,7);
        b.pill([s*2.193,.139,-.216],[0,.081,1.006],.04,navy,.03,7);
        for(let j=0;j<3;j++){
          const d=.482+j*.319;
          b.face([s*d,.36,-.544],[s*(d+.25),.355,-.329],[s*d,.335,-.139],j%2?gold:cream,[s*(d-.183),.355,-.327]);
        }
        b.rod([s*.382,.117,.952],[s*.774,.043,1.167],.026,gold);
        const a=new B();
        a.curve([[0,0,0],[s*.104,.066,.459],[s*.297,-.136,1.196],[s*.06,.169,1.62]],.039,red);
        for(let j=0;j<3;j++)a.box(s*.16,0,.384+j*.451,.254,.062,.136,j%2?gold:mint,0,.29);
        wings.push(a.bake(g,'Pennant',.307*s,.14,.732));
      }
      b.rod([0,.31,-1.426],[0,.195,1.073],.038,navy);
      h.oval(0,0,0,.402,.179,.479,'#ffbc2b');h.oval(0,.136,0,.259,.068,.31,red);
    }else{
      const tone=isBat?'#633abc':white;
      b.oval(0,.538,0,isBat?.533:.462,.393,isBat?.694:1.11,tone);
      if(!isBat){
        b.curve([[0,.531,-.562],[0,.674,-1.082],[0,1.033,-1.242],[0,1.101,-1.573]],.172,white,15);
        for(let j=-2;j<=2;j++)b.oval(j*.113,.477,1.141,.121,.072,.491,ink,0,j*.137);
      }
      h.oval(0,0,0,isBat?.598:.353,isBat?.513:.361,isBat?.47:.397,tone,0,0,0,18);
      if(isBat){
        h.oval(0,-.119,-.308,.387,.235,.196,'#c2aafa');
        h.oval(0,-.074,-.505,.066,.05,.046,ink);
      }else{
        h.oval(0,.263,.01,.226,.121,.241,'#ee362a');
        h.rod([0,-.081,-.341],[0,-.155,-1.094],.111,gold,.009);
      }
      for(let s of sides){
        const a=new B();
        if(isBat){
          const pts=[[0,0,0],[.58*s,.59,-.159],[1.189*s,.537,-.26],[2.075*s,-.113,-.349],[1.413*s,.031,.206],[1.338*s,-.21,.53],[.869*s,-.079,.48],[.483*s,-.352,.976]];
          for(let j=1;j<pts.length-1;j++)a.face(pts[0],pts[j],pts[j+1],j%2?'#6e52bc':'#965bdd');
          a.pill(pts[0],pts[1],.078,navy,.046);a.pill(pts[1],pts[2],.051,navy);a.rod(pts[2],pts[3],.051,'#39e3ff',.024);
          a.rod(pts[1],pts[5],.047,'#61dfff',.017);a.rod(pts[1],pts[7],.044,'#61dfff',.015);
          h.rod([s*.31,.261,.016],[s*.591,.853,.103],.221,'#452e84',.031);
          h.rod([s*.359,.393,-.064],[s*.562,.774,.026],.119,'#f985d0',.013);
          for(let j=0;j<3;j++)a.rod(pts[j+1],pts[j+2],.029,j%2?'#834dc6':'#82f3f9',.013,6);
          for(let k=0;k<4;k++)a.oval(s*(.599+k*.162),.384-.061*k,-.115+.073*k,.061,.047,.066,'#ffcbef',0,0,0,9);
          h.oval(.327*s,.01,-.378,.041,.042,.033,'#ffee88',0,0,0,8);
          h.rod([s*.083,-.174,-.487],[s*.092,-.264,-.52],.039,white,.002);
        }else{
          for(let j=0;j<10;j++){
            a.oval((1.936-j*.119)*s,.144-j*.014,-.57+j*.147,1.015-j*.038,.094,.157,j<4?'#283456':white,0,s*(-.04-j*.059),.071*s,13);
            a.oval((1.091-j*.077)*s,.146,-.49+j*.116,1.102-j*.036,.116,.211,white,0,-s*.33,.061*s,14);
          }
          a.oval(.764*s,.169,-.059,.96,.175,.492,'#e7f8ff',0,0,0,16);
        }
        wings.push(a.bake(g,'Leading wing',s*.251,.519,0));
        h.oval(s*(isBat?.326:.234),-.108,isBat?-.414:-.307,.069,.035,.027,'#fd818e',0,-s*.45);
      }
    }
    const hy=kite?.316:isBat?.701:1.101;
    const head=h.bake(g,'Head',0,hy,kite?-.108:isBat?-.498:-1.532);
    if(!kite)twinkle(head,isBat?.225:.164,.051,isBat?-.444:-.341,isBat?1.066:.733,'blue');
    b.bake(g,'Flight');g.parts={head,hy,wings};return g;
  }

  function ground(id){
    const root=group(null,id===10?'Jade':id===15?'Lantern':'Boing'),b=new B(),h=new B(),arms=[];
    let hy=.66,hz=-.817;
    if(id===10){
      b.oval(0,.56,0,.859,.447,1.063,'#0f8064');
      b.oval(0,.323,0,.905,.203,1.126,'#ffd473');
      b.ring(0,.345,0,.854,.062,'#fdc644',PI/2,0,0,16);
      for(let k=0;k<8;k++){
        const a=k*PI/4;
        b.oval(.545*Math.sin(a),.793,.678*Math.cos(a),.25,.106,.232,'#32c183',.428*Math.cos(a),0,-.462*Math.sin(a),9);
        b.oval(.778*Math.sin(a),.519,.98*Math.cos(a),.164,.092,.118,k%2?'#6de087':'#ffee97',0,a,0,10);
      }
      b.rod([0,.951,0],[0,1.031,0],.36,'#237c59',.319,6,true);
      b.rod([0,1.023,0],[0,1.071,0],.299,'#87da51',.264,6,true);
      h.oval(0,0,0,.46,.406,.498,'#79d969');
      h.oval(0,-.122,-.263,.351,.259,.273,'#ffedc0');
      for(const s of sides){
        b.oval(s*.762,.239,.52,.352,.142,.321,'#53c968');
        const a=new B().oval(s*.239,0,0,.38,.15,.213,'#6bca64',0,-s*.414);
        arms.push(a.bake(root,'Flipper',s*.613,.312,-.541));
      }
    }else if(id===15){
      hy=1.562;hz=-.337;
      b.box(0,.885,0,1.454,1.05,1.251,'#535080',0,0,0,.244);
      b.box(0,.968,-.572,1.099,.45,.215,'#ff8e31',0,0,0,.106);
      for(const s of sides){
        b.box(.374*s,.306,.142,.583,.586,.862,'#373958',0,0,0,.151);
        const a=new B();
        a.box(0,-.15,0,.624,.678,.613,'#6d619a',0,0,0,.154);
        a.box(0,-.528,0,.478,.092,.501,'#61dfff',0,0,0,.04);
        a.box(0,-.845,-.081,.684,.562,.813,'#49436f',0,0,0,.186);
        arms.push(a.bake(root,'Granite knuckle',.917*s,1.341,-.109));
      }
      h.box(0,.082,0,1.498,1.063,1.307,'#8875b8',0,0,0,.28);
      h.box(0,.071,-.572,1.193,.61,.362,'#292743',0,0,0,.162);
      for(const s of sides)h.oval(s*.274,.103,-.76,.106,.172,.039,'#ffde60');
      h.rod([0,.556,0],[0,.996,-.087],.263,'#61dfff',.021,5,true);
      for(const s of sides){
        h.rod([s*.296,.505,.047],[s*.443,.842,.078],.158,'#7feeff',.013,5,true);
        h.oval(s*.397,-.098,-.762,.081,.029,.017,'#e07e9e',0,0,0,9);
        h.oval(s*.269,.159,-.799,.044,.049,.021,white,0,0,0,8);
        b.box(.424*s,.931,.631,.077,.493,.09,'#343151',0,0,-s*.24,.028);
        b.box(.432*s,.973,.676,.043,.351,.047,'#63e5fd',0,0,-s*.24,.019);
      }
      b.rod([0,.954,.601],[0,.954,.733],.232,navy,.216,8,true);
      b.rod([0,.954,.742],[0,.954,.764],.16,'#ffae35',.161,6,true);
      star(b,0,.956,.774,.122,'#fff0a1');
    }else{
      hy=.607;hz=-.1;
      b.box(0,.15,0,1.403,.226,2.07,navy,0,0,0,.103);
      for(let k=0;k<5;k++)b.ring(0,.264+.081*k,.1,.413,.063,k%2?gold:cream,PI/2);
      h.box(0,0,.03,1.584,.636,1.438,'#fc5349',0,0,0,.251);
      h.oval(.852,.015,-.387,.294,.292,.441,'#ce2d37');
      for(let i=-1;i<=1;i++)h.oval(i*.451,.014,-.521,.31,.332,.381,'#ff5744');
      h.box(0,0,.681,1.518,.583,.562,navy,0,0,0,.205);
      h.box(0,0,.885,1.453,.412,.184,gold,0,0,0,.082);
      for(let j=-2;j<=2;j++)h.box(j*.209,0,.989,.096,.26,.034,j%2?red:cream,0,0,-.393);
      for(const s of sides){
        h.oval(s*.69,-.008,.719,.113,.148,.139,'#ffba19');
        b.box(s*.569,.078,-1.033,.161,.107,.412,gold,.313,0,0,.041);
      }
      star(h,0,0,-.92,.17,cream);
    }
    b.bake(root,'Hull');
    const head=h.bake(root,'Top',0,hy,hz);if(id===10)twinkle(head,.218,.043,-.44,1);
    root.parts={head,hy,arms};return root;
  }
  function build(i){return [6,7,8,9,14].includes(i)?fourLegs(i):[11,12,13].includes(i)?flyer(i):ground(i)}
  function move(g,t,air,lean,show){
    const {body,legs,head,wings,arms,tail,hy}=g.parts,id=g.userData.id;
    blink(head,t+.18*id);
    const beat=t*(show?2.256:id===6?13.6:10.8);
    if(body){
      body.position.y=Math.abs(Math.sin(beat))*(show?.014:.083);
      for(const leg of legs){
        leg.rotation.x=leg.userData.phase*(air>.32?.59:Math.cos(beat)*(show?.093:.67));
        leg.position.y=.738+Math.max(0,leg.userData.phase*Math.sin(beat))*(show?0:.1);
      }
      tail.rotation.y=.34*Math.sin(t*5.7);tail.rotation.x=.139*Math.cos(beat);
    }
    if(arms)arms.forEach((arm,i)=>{arm.rotation.x=(i?1:-1)*Math.sin(beat)*.41});
    if(wings)wings.forEach((a,i)=>{
      a.rotation.z=(i?1:-1)*(id===11?.163:.38)*Math.sin(t*(id===13?11:5.7));
      a.rotation.x=id===11?.171*Math.sin(t*6.1+i*.4):.062*Math.sin(t*5);
    });
    head.rotation.y=show?.138*Math.sin(t*1.826):-lean*.236;
    head.rotation.x=.057*Math.sin(beat);
    if(hy)head.position.y=hy+.043*Math.sin(t*5.3);
  }
  return {build,move};
})(typeof Forms==='undefined'?require('./forms.js'):Forms);
if(typeof module!=='undefined')module.exports=AlpineFriends;
