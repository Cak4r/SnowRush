/* The rescue crew – distinct silhouettes, saddles and moving parts. */
const Crew = ((A)=>{
  "use strict";
  const {T,V,PI,Batch,paint,group,star,eyes,twinkle,blink,white,navy,ink,snow,mint,red,gold}=A;
  const sides=[-1,1];
  function stow(g,body,head,hy,hz,arms=[],tail=null){
    body.bake(g,'Body');const h=head.bake(g,'Head',0,hy,hz);
    g.parts={head:h,arms,tail,hy,hz};return g;
  }
  function penguin(){
    const g=group(null,'Pip'),b=new Batch(),h=new Batch(),arms=[];
    // Plump downhill belly, a little sailcloth saddle and mustard-coloured webbed feet.
    b.oval(0,.436,.153,.619,.446,.953,'#133556',0,0,0,24);
    b.oval(0,.294,-.041,.607,.288,.903,white,0,0,0,20);
    b.oval(0,.712,.159,.436,.15,.476,'#2d6f83');
    b.oval(0,.733,.168,.386,.156,.432,'#128d94');
    b.oval(0,.531,1.001,.158,.106,.371,navy,-.31);
    h.oval(0,0,0,.596,.574,.55,'#193455',0,0,0,26);
    for(const s of sides){
      h.oval(.193*s,-.041,-.313,.34,.402,.244,white,-.056,s*.36,-s*.22,22);
      h.oval(.358*s,-.081,-.477,.094,.054,.024,'#ff9483',0,-s*.65,0,16);
      b.oval(.314*s,.233,.989,.194,.119,.299,'#ff901d',-.12,.218*s);
      for(let j=-1;j<=1;j++){
        b.oval(.353*s+.111*j,.21,1.236-.042*Math.abs(j),.098,.078,.146,'#ffbe1c',-.12,j*.253,0,12);
      }
      const wing=new Batch();
      wing.oval(.305*s,0,.118,.514,.132,.227,'#163755',0,-.358*s,0,20);
      wing.oval(.291*s,-.05,.097,.462,.098,.192,'#88c2dc',0,-.343*s,0,16);
      wing.oval(.55*s,.074,.17,.134,.056,.074,'#2f5d7a',0,-.352*s,0,12);
      arms.push(wing.bake(g,'Flipper',s*.425,.417,-.15));
    }
    h.oval(0,-.121,-.527,.179,.085,.176,'#b94e22',0,0,0,18);
    h.oval(0,-.094,-.546,.178,.082,.187,'#ffad15',0,0,0,20);
    h.oval(0,-.161,-.531,.139,.053,.124,'#ee7e18',0,0,0,16);
    h.oval(0,-.322,.014,.578,.132,.552,'#ff432d',0,0,0,18);
    h.oval(0,-.388,.031,.564,.117,.524,'#ee302e',0,0,0,20);
    h.oval(.395,-.292,-.363,.143,.121,.124,'#ff553b');
    h.oval(.575,-.332,-.24,.103,.073,.271,red,0,.668);
    h.oval(0,.391,.048,.501,.314,.493,'#0fc6bc',0,0,0,24);
    h.oval(0,.304,.012,.572,.143,.539,'#f59d26',0,0,0,24);
    for(let j=0;j<26;j++){
      const a=j*2*PI/26;
      h.oval(.532*Math.sin(a),.313,.511*Math.cos(a),.082,.117,.076,j%2?'#ffca31':'#ffbc25',0,a,0,9);
    }
    h.oval(0,.715,.117,.171,.168,.158,'#fbfdff');
    for(let j=0;j<8;j++)h.oval(.124*Math.sin(j*.786),.738,.117+.126*Math.cos(j*.786),.074,.103,.072,white,0,0,0,9);
    h.oval(-.236,.315,-.519,.106,.105,.054,navy,0,.385);
    star(h,-.23,.316,-.585,.083,'#ffef56');
    for(const s of sides){
      // A striped knitted cap, a two-layer down tail and a saddle clasp.
      b.oval(.11*s,.599,1.006,.099,.072,.225,'#23567a',-.34,s*.226,0,12);
      b.oval(.575*s,.444,.168,.044,.118,.114,mint,0,0,0,10);
      b.oval(.605*s,.461,.179,.031,.071,.075,gold,0,0,0,8);
      h.oval(.537*s,-.252,-.243,.094,.089,.051,'#ef533a',0,-s*.68,0,9);
    }
    for(let j=0;j<16;j++){
      const a=j*PI/8,c=j%2?'#b2f7df':'#16ac9a';
      h.rod([.467*Math.sin(a-.062),.504,.049+.46*Math.cos(a-.062)],
        [.452*Math.sin(a),.547,.048+.445*Math.cos(a)],.023,c,.017,6);
    }
    stow(g,b,h,.751,-.674,arms);
    twinkle(g.parts.head,.224,.014,-.553,.957,'blue');return g;
  }
  function yeti(){
    const g=group(null,'Boulder'),b=new Batch(),h=new Batch(),arms=[],legs=[];
    b.oval(0,.991,.062,.875,.868,.774,'#c5e2ff',0,0,0,22);
    b.oval(0,.952,-.176,.732,.68,.689,white,0,0,0,22);
    b.oval(0,1.469,.194,.654,.29,.688,'#acceef');
    for(const s of sides){
      const foot=new Batch();
      foot.oval(.027*s,-.187,.029,.401,.47,.479,'#bedef9');
      foot.oval(.011*s,-.384,-.246,.428,.259,.632,'#749bd2',0,0,0,18);
      const arm=new Batch();
      arm.pill([0,0,0],[.22*s,-.471,-.129],.413,snow,.367);
      arm.oval(.246*s,-.772,-.297,.432,.434,.414,'#678ec6',0,0,0,18);
      arm.oval(.075*s,-.657,-.531,.224,.214,.241,'#85a9d5',0,0,0,14);
      for(let j=0;j<7;j++){
        const a=2*PI*j/7;
        arm.oval(.226*s+.26*Math.cos(a),-.432,-.125+.238*Math.sin(a),.173,.245,.185,j%2?'#d4eaff':white,.1,0,-s*.298,11);
      }
      for(let i=0;i<3;i++){
        arm.oval((.089+.168*i)*s,-.82,-.58,.144,.179,.126,'#81a6db',0,0,0,12);
        foot.oval(s*(-.209+.226*i),-.445,-.754,.135,.16,.214,'#86a8d7');
      }
      arms.push(arm.bake(g,'Fist',.749*s,1.262,-.095));legs.push(foot.bake(g,'Snow boot',.42*s,.648,.1));
    }
    h.oval(0,.057,0,.716,.689,.658,white,0,0,0,24);
    for(let j=0;j<15;j++){
      const a=2*PI*j/15;
      h.oval(.563*Math.cos(a),.025+.481*Math.sin(a),-.218,.206,.224,.311,j%2?'#f5faff':'#d9eaff',0,0,a+.34,13);
    }
    h.oval(0,-.026,-.417,.54,.496,.307,'#739dce',0,0,0,22);
    h.oval(0,-.216,-.613,.362,.253,.218,'#c0ddf7',0,0,0,20);
    h.oval(0,-.109,-.796,.161,.084,.072,navy,0,0,0,16);
    h.oval(-.041,-.089,-.863,.049,.016,.012,'#7292ae');
    h.oval(0,-.299,-.81,.153,.089,.045,'#49304b');
    h.oval(0,-.331,-.842,.088,.044,.024,'#fd736c');
    for(const s of sides){
      h.oval(.368*s,-.123,-.653,.096,.054,.017,'#f692a4',0,-s*.42);
      h.loft(s*.409,.371,.055,[[0,.178,.16,0,'#533f85'],[.156,.159,.143,.025,'#7562a8',s*.169],[.287,.118,.104,.068,'#9281ce',s*.258],[.404,.077,.07,.13,'#ffdb85',s*.237],[.463,.014,.022,.17,'#ffeea9',s*.186]],15);
      h.rod([.124*s,-.276,-.844],[.132*s,-.189,-.853],.038,white,.006);
      h.curve([[.109*s,.209,-.716],[.245*s,.259,-.674],[.349*s,.213,-.603]],.043,white);
    }
    h.oval(0,-.48,.009,.72,.178,.646,'#ff713f');
    h.oval(0,-.574,.042,.711,.108,.631,'#d83843');
    for(let j=0;j<16;j++){
      const u=j*PI/8;
      b.oval(.699*Math.sin(u),1.243+.072*Math.cos(4*u),.094+.665*Math.cos(u),.164,.244,.14,
        j%2?snow:'#e2f5fe',-.13*Math.cos(u),u,.296,10);
      if(j%2)h.oval(.698*Math.sin(u),-.5,.622*Math.cos(u),.047,.094,.042,'#ffe78f',0,u,-.32,8);
    }
    for(const s of sides)for(let i=0;i<3;i++)
      h.oval(.621*s,.038-i*.151,.192,.189,.116,.174,'#dbf0fc',.27,s*.123,.43*s,10);
    for(let j=0;j<4;j++)h.oval(.164*(j-1.5),.546,-.324,.155,.267,.16,'#f6fdff',.484,0,(j-1.5)*.356);
    stow(g,b,h,1.679,-.616,arms);g.parts.legs=legs;
    twinkle(g.parts.head,.221,.041,-.695,.944,'blue');return g;
  }
  function eagle(){
    const g=group(null,'Comet'),b=new Batch(),h=new Batch(),arms=[];
    b.oval(0,.659,.108,.542,.418,1.071,'#97502c');
    b.oval(0,.572,-.128,.53,.296,.844,'#fbd89c');
    for(let i=-2;i<=2;i++)b.oval(i*.16,.636,1.049,.168,.084,.611,i%2?'#532c32':'#794231',0,i*.134);
    for(const s of sides){
      const a=new Batch();
      for(let i=0;i<7;i++){
        a.oval(s*(1.627-i*.19),.082+.014*i,-.458+i*.204,1.03-i*.057,.072,.224,i%2?'#653030':'#562d31',0,s*(-.182-i*.074),.061*s,12);
        a.oval(s*(.831-i*.088),.11+.021*i,-.394+i*.178,.947-i*.069,.094,.207,i%2?'#c55829':'#e88132',0,s*(-.188-i*.099),.07*s,12);
      }
      a.oval(s*.61,.193,-.156,.824,.137,.438,'#9d4928',0,.136*s,.11*s);
      for(let k=0;k<5;k++){
        a.oval(s*(.617-.066*k),.292,.176*k-.309,.481,.046,.122,'#e9a33d',0,-s*(.36+k*.076),.163*s,10);
        a.oval(s*(2.163-.209*k),.138,-.548+k*.264,.289,.073,.092,'#fdcc7e',0,-s*(.158+k*.081),.089*s,9);
      }
      arms.push(a.bake(g,'Wing',.365*s,.623,0));
      b.pill([s*.189,.387,.167],[s*.23,.169,.661],.088,'#f29923');
      for(let j=-1;j<=1;j++)b.rod([s*.23,.149,.619],[s*.239+j*.077,.091,.861],.051,navy,.01);
    }
    h.oval(0,0,0,.50,.491,.511,white,0,0,0,22);
    h.oval(0,-.208,.11,.47,.277,.479,'#fdf5e0');
    h.oval(0,-.072,-.48,.217,.141,.264,gold,.16);
    h.rod([0,-.09,-.633],[0,-.265,-.718],.106,'#ef921b',.023);
    for(let j=-1;j<2;j++)h.oval(j*.109,.432,.111,.093,.107,.267,'#ffb438',-.48,j*.354,0,12);
    for(const s of sides){
      h.curve([[s*.117,.192,-.466],[s*.237,.246,-.393],[s*.351,.238,-.285]],.037,'#ffb646');
      h.oval(.33*s,-.079,-.387,.072,.039,.025,'#ff937b',0,-s*.641);
      for(let j=0;j<4;j++)h.oval(s*(.194+j*.074),-.261,.076-j*.063,.105,.228,.172,'#f7f5e1',-.32,0,s*.314,11);
    }
    h.oval(0,-.334,.012,.49,.145,.46,'#0db1a8');
    h.oval(0,-.365,-.439,.091,.09,.041,gold);
    stow(g,b,h,1.019,-.76,arms);twinkle(g.parts.head,.221,.067,-.455,1.015,'cocoa');return g;
  }
  function sled(){
    const g=group(null,'Flash'),b=new Batch(),h=new Batch();
    b.box(0,.348,.432,.883,.613,2.08,ink,0,0,0,.25);
    b.box(0,.615,.273,1.132,.406,2.276,red,.052,0,0,.157);
    b.box(0,.773,.281,.769,.439,1.558,navy,.094,0,0,.191);
    b.box(0,.94,-.781,1.24,.828,1.307,red,.294,0,0,.242);
    b.box(0,.965,-1.355,.948,.275,.169,ink,.32,0,0,.08);
    b.box(0,.978,-1.437,.694,.178,.104,'#fff8b0',.31,0,0,.049);
    b.box(0,.725,-1.395,.577,.159,.051,navy,.18,0,0,.022);
    for(let j=-2;j<=2;j++)b.box(.096*j,.719,-1.433,.03,.109,.018,'#467491',.218,0,-.191);
    b.box(0,1.242,-1.112,.362,.039,.631,white,.306,0,0,.017);
    b.box(0,1.256,-1.119,.146,.036,.637,gold,.306,0,0,.017);
    b.rod([0,.701,1.359],[0,.701,1.491],.158,navy,.161,14);
    b.rod([0,.701,1.491],[0,.701,1.532],.119,gold,.129,14);
    b.box(0,.738,1.394,.754,.199,.127,navy,-.07,0,0,.05);
    b.box(0,.744,1.459,.569,.108,.049,'#ff3920',-.07,0,0,.022);
    b.box(0,1.35,-.835,1.004,.522,.124,'#165171',.51,0,0,.055);
    b.box(0,1.559,-.713,.993,.061,.132,'#4abfe2',.51,0,0,.027);
    // The rear cowling, metal studs and instruments are legible from the chase camera.
    b.box(0,.368,1.501,.876,.223,.131,'#132d48',0,0,0,.063);
    for(let k=-3;k<=3;k++){
      b.box(k*.107,.341,1.574,.054,.149,.055,k%2?'#487390':'#2a4866',.114,0,-.279);
      b.box(k*.102,.921,.978,.012,.031,.245,'#324e66',.04);
    }
    b.box(0,.816,1.382,.692,.134,.098,'#a42032',0,0,0,.056);
    b.box(0,.793,1.472,.558,.061,.029,'#ffd94a',0,0,0,.014);
    for(let k=0;k<3;k++){
      b.box(-.128+k*.128,.691,1.576,.049,.081,.025,'#fff5ab',0,0,-.343);
      b.box(0,1.561-.098*k,-.682-.051*k,.799-.113*k,.012,.041,'#81cce2',.53);
    }
    b.oval(0,1.333,-.743,.153,.029,.177,navy,.296,0,0,16);
    b.oval(0,1.36,-.728,.126,.021,.136,gold,.295,0,0,16);
    for(const s of sides){
      b.box(.69*s,.118,-.872,.211,.167,1.659,navy,0,0,0,.078);
      b.box(.69*s,.213,-1.763,.2,.135,.363,red,.502,0,0,.064);
      b.rod([.403*s,.641,-.821],[.69*s,.202,-.963],.073,'#99bbd1');
      b.rod([.496*s,.751,-.616],[.694*s,.207,-.971],.047,gold);
      b.box(.596*s,.526,.156,.255,.087,1.448,'#33506b',0,0,0,.042);
      for(let i=0;i<6;i++)b.box(.446*s,.359,1.234-i*.282,.091,.265,.127,'#334d62',.31,0,0,.02);
      b.box(.614*s,.964,-.751,.031,.097,.875,white,.379);
      b.rod([s*.256,1.076,-.494],[s*.518,1.272,-.331],.047,'#25445e');
      b.rod([.453*s,1.27,-.335],[.735*s,1.27,-.335],.064,ink);
      b.rod([s*.491,.629,1.199],[s*.491,.685,1.491],.113,'#6b92af');
      b.rod([s*.491,.682,1.477],[s*.491,.69,1.502],.084,ink);
      b.rod([s*.491,.69,1.502],[s*.491,.692,1.517],.061,'#05ede5');
      b.rod([s*.464,.993,-1.397],[s*.464,.998,-1.466],.122,navy);
      b.rod([s*.464,.998,-1.466],[s*.464,.998,-1.489],.082,'#fff599');
      b.rod([.453*s,.77,1.143],[.623*s,.934,1.195],.043,'#97b4c9');
      b.rod([.617*s,.93,1.197],[.62*s,.928,.393],.041,ink);
      b.rod([.621*s,.923,.393],[.516*s,.735,.266],.041,navy);
      b.box(s*.622,.92,.824,.103,.089,.442,'#f9c333',0,0,0,.041);
      b.rod([.465*s,1.272,-.667],[.646*s,1.486,-.733],.032,navy);
      b.oval(s*.676,1.508,-.726,.153,.098,.049,ink,.16,-s*.25,-s*.15,12);
      b.oval(s*.676,1.511,-.695,.127,.078,.042,'#60cadd',.16,-s*.25,-s*.15,12);
      b.oval(s*.699,1.518,-.658,.046,.047,.009,'#b2ecff',.126,-s*.25,-.265,10);
      b.box(.646*s,1.27,-.338,.041,.139,.14,gold,0,0,0,.018);
      for(let i=0;i<3;i++){
        b.box(.545*s,.197,-.967-i*.168,.07,.065,.181,red,.24,0,0,.023);
        b.rod([s*.63,.887+.059*i,-1.024],[s*.63,.917+.059*i,-.756],.026,navy);
      }
    }
    h.box(0,0,0,.432,.209,.144,ink,.39,0,0,.052);h.box(0,.022,.073,.309,.115,.023,'#32e4e2',.39);
    for(let j=0;j<6;j++)h.box(-.121+j*.042,.029,.093,.022,.068,.011,j>3?'#ffe153':'#14699a',.39);
    const gauges=[];
    for(const s of sides){
      h.rod([.297*s,-.055,-.026],[.297*s,.041,.109],.113,ink,.121,14);
      h.rod([.297*s,.042,.111],[.297*s,.061,.124],.096,s===1?'#164175':'#09768c',.096,14);
      h.ring(.297*s,.056,.123,.1,.013,'#becfde',-.703,0,0,16);
      for(let i=-4;i<=4;i++){
        const a=i*.493,dy=Math.cos(a);
        h.oval(.297*s+Math.sin(a)*.075,.064+dy*.063,.131-dy*.043,.006,.007,.006,i>=3?red:'#b8f7ff',0,0,0,7);
      }
      const face=group(g,'Instrument',.297*s,1.334,-.337);face.rotation.x=-.621;
      const needle=new Batch();
      needle.rod([0,0,0],[0,.071,0],.009,'#ffdf5c',.004,8);
      needle.oval(0,0,0,.016,.016,.013,white,0,0,0,8);
      gauges.push(needle.bake(face,s===1?'Energy':'Speed'));
    }
    stow(g,b,h,1.26,-.477);g.parts.gauges=gauges;return g;
  }
  function dragon(){
    const g=group(null,'Puff'),b=new Batch(),h=new Batch(),arms=[];
    b.oval(0,.746,.124,.644,.661,.943,'#10b69c',0,0,0,20);
    b.oval(0,.622,-.224,.594,.562,.648,'#ffecb5');
    const tailB=new Batch();
    tailB.rod([0,0,0],[0,-.148,.779],.372,mint,.201);
    tailB.rod([0,-.148,.779],[0,.084,1.316],.207,'#17bcac',.08);
    tailB.oval(0,.157,1.353,.183,.156,.31,'#ff6c3a',-.57);
    for(let i=0;i<4;i++)tailB.rod([0,.244-i*.066,.142+i*.211],[0,.456-i*.072,.289+i*.222],.124,gold,.005);
    const tail=tailB.bake(g,'Tail',0,.713,.692);
    for(const s of sides){
      const a=new Batch();const c='#085e72',mem='#14819a';
      const w=[[0,0,0],[s*.342,.534,-.011],[s*.911,.601,.067],[s*.681,.198,.271],[s*.864,.081,.432],[s*.483,-.007,.429],[s*.465,-.212,.567]];
      for(let i=1;i<w.length-1;i++)a.face(w[0],w[i],w[i+1],i%2?c:mem);
      a.pill(w[0],w[1],.064,mint,.053);a.pill(w[1],w[2],.053,mint,.021);
      a.rod(w[1],w[4],.045,mint,.015);a.rod(w[1],w[6],.041,mint,.012);
      a.oval(...w[2],.067,.071,.075,gold);
      arms.push(a.bake(g,'Fin wing',s*.515,.949,.208));
      for(const j of [-1,1]){
        b.oval(.424*s,.399,.113+.472*j,.236,.302,.264,mint);
        b.oval(.466*s,.215,.472*j,.236,.191,.318,'#098b85');
        for(let k=-1;k<=1;k++)b.oval(.466*s+.123*k,.179,.472*j-.254,.073,.082,.125,'#fff7cd',.26);
      }
    }
    h.oval(0,0,0,.712,.645,.641,mint,0,0,0,24);
    h.oval(0,-.209,-.427,.509,.316,.353,'#fff0b5',0,0,0,18);
    h.oval(0,-.259,-.719,.142,.111,.066,'#692632');
    h.oval(0,-.311,-.757,.093,.053,.034,'#fa6a67');
    h.oval(0,-.048,-.582,.305,.146,.225,'#48d8ae');
    for(const s of sides){
      h.oval(.105*s,-.039,-.789,.031,.042,.026,'#12847e');
      h.oval(.46*s,-.107,-.479,.103,.056,.024,'#ff826a',0,-s*.657);
      h.loft(s*.359,.398,.015,[[0,.153,.169,0,'#d96c20'],[.107,.164,.149,.031,'#ff982c',s*.082],[.156,.154,.138,.068,'#ffb029',s*.112],[.205,.133,.126,.104,'#ffcd37',s*.152],[.33,.103,.102,.147,'#ffdf48',s*.185],[.428,.07,.066,.251,'#fff078',s*.199],[.452,.016,.018,.315,'#fff7a6',s*.185]],18);
      for(let j=0;j<3;j++)h.oval(s*(.452+j*.058),-.039-.017*(j%2),-.502+.059*j,.016,.016,.017,'#fff9b4',0,0,0,8);
      h.oval(s*.669,.153,.029,.166,.094,.326,'#07958c',.52,-s*.792,s*.09);
      h.oval(s*.691,.158,-.019,.139,.067,.214,'#54ead0',.52,-s*.798,s*.09);
      h.curve([[.265*s,.239,-.56],[.325*s,.267,-.525],[.393*s,.247,-.496]],.021,'#0f998b');
      h.rod([s*.08,-.21,-.772],[s*.08,-.27,-.785],.031,white,.006);
      for(let j=0;j<4;j++){
        b.oval(.617*s,.731+.102*(j%2),.022+j*.161,.047,.071,.068,j%2?'#6cf1c6':'#32d4b3',.176,0,-s*.493,10);
        h.oval(.672*s,.064-j*.047,.012+j*.065,.044,.039,.056,'#7ee5bf',0,.238*s,0,9);
      }
    }
    h.oval(0,.556,.24,.108,.167,.318,'#ff6e35',.1);
    star(h,0,.319,-.567,.108,'#fffacf');
    h.oval(0,-.381,.059,.609,.167,.572,'#ff4b36');
    h.oval(.52,-.372,.062,.165,.145,.127,'#ed3635');
    h.oval(.698,-.426,.257,.127,.066,.351,'#ff562a',-.16,.39,-.16);
    h.oval(0,-.49,-.321,.11,.08,.113,'#93531f');
    h.oval(0,-.544,-.395,.139,.128,.131,'#ffb81a',0,0,0,18);
    h.ring(0,-.539,-.4,.133,.017,'#ffda5b',PI/2);
    h.oval(0,-.582,-.52,.031,.028,.015,'#7c3922');
    h.oval(-.046,-.486,-.487,.032,.019,.013,white);
    stow(g,b,h,1.329,-.773,arms,tail);twinkle(g.parts.head,.289,.054,-.603,1.328,'teal');return g;
  }
  const makers=[null,penguin,yeti,eagle,sled,dragon];
  const regional=typeof AlpineFriends==='undefined'?require('./partners.js'):AlpineFriends;
  // One geometry per detail level. Each animated copy has its own bones and transforms.
  const templates=new Map();
  function make(i){
    const key=i*2+Number(Batch.lite);
    if(!templates.has(key)){
      const first=i>5?regional.build(i):makers[i]();first.userData.id=i;
      templates.set(key,first);
    }
    const model=templates.get(key),g=model.clone(true),nodes=[],copies=new Map();
    model.traverse(o=>nodes.push(o));
    let j=0;g.traverse(o=>copies.set(nodes[j++],o));
    const ref=o=>Array.isArray(o)?o.map(ref):copies.get(o)||o;
    g.parts=Object.fromEntries(Object.entries(model.parts).map(([k,v])=>[k,ref(v)]));
    if(model.parts.head.gaze)g.parts.head.gaze=ref(model.parts.head.gaze);
    return g;
  }
  function animate(g,t,air=0,lean=0,show=false){
    if(g.userData.id>5){regional.move(g,t,air,lean,show);return}
    const id=g.userData.id,{head,hy,arms,tail}=g.parts,life=id!==4;
    if(life){
      blink(head,t+id*.39);
      head.rotation.y=show?-.24+.095*Math.sin(t*1.7):lean*-.29;
      head.rotation.x=-.083+Math.sin(t*2.82)*.067;
      head.rotation.z=.052*Math.sin(t*1.69);
      head.position.y=hy+Math.sin(t*4)*.043;
    }
    arms.forEach((a,i)=>{
      const s=i?1:-1;
      if(id===2){a.rotation.x=.385*s*Math.sin(t*6.5)+air*.4;a.rotation.z=s*(air*.567+.12)}
      else a.rotation.z=s*((id===3?.16:.32)*Math.sin(t*(id===5?8.4:5.6))+.11+air*.3);
    });
    if(id===2)g.parts.legs.forEach((foot,i)=>{
      foot.rotation.x=(i?1:-1)*Math.cos(t*6.5)*(show?.069:.513);
      foot.position.y=.667+.192*Math.max(0,(i?1:-1)*Math.sin(t*6.5));
    });
    if(tail){tail.rotation.y=.268*Math.sin(3*t);tail.rotation.x=.14*Math.sin(6*t)}
  }
  function pov(id=0){
    const g=group(null,'Visor cam');
    const [coat,hand,cuff,fur]=[
      [red,navy,gold,'#ffb780'],['#169d9b','#744431','#ff9f25','#d08a55'],
      ['#8962f4','#452578',mint,'#fff2ff'],['#f5d181','#fff4e7','#754135','#f5efe9'],
      ['#40c9db','#7d4333','#f3bf45','#cadbec'],['#f14945','#da7144','#ffb62a','#ef9c3e'],
      ['#70a1cf','#f7c558','#ff8a17','#fff16e'],['#f3f8ff','#161e2c','#e25362','#252638'],
      ['#f7f5e2','#8e6149','#e59b66','#fef3e7'],['#c9956e','#d0a485','#64a5dd','#f8e3c8'],
      ['#fdf6f2','#fbe8eb','#ed749f','#fffaf8']
    ][id];
    for(let s of sides){
      const b=new Batch();
      b.pill([s*.507,-.509,.09],[s*.453,-.315,-.323],.105,coat,.094);
      b.rod([s*.46,-.352,-.259],[s*.45,-.311,-.337],.105,cuff,.103);
      b.oval(s*.445,-.294,-.387,.108,.101,.142,hand,0,0,0,20);
      b.oval(s*.374,-.268,-.401,.047,.061,.083,hand);
      b.oval(s*.445,-.191,-.387,.044,.008,.034,cuff);
      if(id===1||id>=5)for(let j=-1;j<=1;j++)b.oval(s*.445+j*.024,-.198,-.421,.011,.008,.014,fur);
      else for(let j=0;j<3;j++)b.box(s*.445,-.181,-.387,.047,.005,.007,white,0,j*PI/3);
      b.rod([s*.394,-.222,-.419],[s*.624,-.649,-.926],.016,'#4f7395');
      b.rod([s*.394,-.216,-.412],[s*.447,-.345,-.562],.03,ink);
      b.rod([s*.394,-.213,-.411],[s*.394,-.245,-.433],.032,gold);
      b.rod([s*.474,-.356,-.228],[s*.468,-.344,-.251],.112,navy,.109,16);
      b.rod([s*.468,-.342,-.252],[s*.464,-.335,-.267],.111,white,.112,16);
      for(let j=0;j<4;j++){
        b.box(s*.472,-.227-j*.012,-.302+j*.032,.114,.009,.013,j%2?cuff:coat,.277);
        b.oval(s*(.383+j*.038),-.205-.008*Math.abs(1.5-j),-.451,.011,.01,.018,cuff,.24,0,0,8);
      }
      b.bake(g,'Glove');
    }
    return g;
  }
  return {make,animate,pov};
})(typeof Forms==='undefined'?require('./forms.js'):Forms);
if(typeof module!=='undefined')module.exports=Crew;
