/* 成算 · 首页试算块。只依赖本页 DOM，不发除模型端点以外的任何请求。
   结论由下面的算式给；模型那一句是补充说明，不参与判定。 */
(function(){
"use strict";

var FX=6.7227, RATE=0.127, FIX_USD=0.40;
var ENDPOINT="https://text.pollinations.ai/openai";
var MODEL="openai";
var zh=(document.documentElement.getAttribute("lang")||"").toLowerCase().indexOf("zh")===0;

var T=zh?{
  head:"一单，你自己填的数",
  cny:"人民币",
  usd:"美元",
  linePrice:"售价",
  lineGoods:"货 + 包装",
  lineShip:"运费 + 关税 + 报关",
  lineFee:"平台抽成 12.7% 加每单 0.40 美元",
  linePromo:"推广 + 月租摊到每单",
  lineRet:"退货摊到每单",
  total:"剩下",
  lines:[
    ["运费 + 关税 + 报关","90 元","直发这条路作废"],
    ["美国境内那一程","46 元","备货代发作废，整个方向作废"],
    ["退货率 / 当月未谈拢个案","10% / 2 次","当月停售复盘"]
  ],
  rate:"上面的数没算提现损耗。真正到你卡上大概是 80–85%，不是 100%。",
  ok:"过",
  watch:"勉强通过 · 带警告",
  no:"不过",
  why:{
    left:"这一单是亏的。先让它转正，别的以后再说。",
    ship:"运费加关税加报关超过 90 元了。",
    dom:"美国境内那段超过 46 元了。",
    rr:"退货率超过 10%。评级一降，下个月每单还要多交约 6 个百分点。",
    margin:"毛利太薄。最贵的一行常常是运费，不是货。",
    clean:"三条线都没超。剩下多少，看你填的数。"
  },
  askBtn:"让模型补一句",
  againBtn:"再问一次",
  askedNote:"免费接口限速，同一个网络 45 秒只能问一次。",
  sending:"模型在想…",
  label:"模型的旁注",
  disclaim:"这只是补充说明，结论看上面的表。",
  errCors:"没连上。可能被网络或浏览器插件拦了。",
  errLimit:"这个 IP 刚问过（45 秒一次）。等会儿再点，或者不点也行，结论在上面那张表里。",
  errOther:"接口回话不正常。",
  promptSys:"你是跨境电商单位经济的复核助手。只依据用户给出的数字补充说明，不得引入任何未出现在这些数字里的事实、费率、政策或案例；判断不了的地方写“未核实”。不得改动表中数字，不得给出新的结论档位。不超过 120 字，中文，不用 Markdown，不写鼓励语，不预测收入。"
}: {
  head:"One order, on the numbers you typed",
  cny:"CNY",
  usd:"USD",
  linePrice:"Price",
  lineGoods:"Goods + packaging",
  lineShip:"Freight + duty + customs",
  lineFee:"Marketplace fee 12.7% + $0.40 per order",
  linePromo:"Ads + shop rent per order",
  lineRet:"Returns per order",
  total:"Left over",
  lines:[
    ["Freight + duty + customs","90 CNY","the direct-ship route is done"],
    ["The US leg","46 CNY","the 3PL route is done, and with it the idea"],
    ["Return rate / failed cases in a month","10% / 2","sales pause that month for a review"]
  ],
  rate:"None of the figures above include payout losses. What reaches your bank is roughly 80–85%, not 100%.",
  ok:"Passes",
  watch:"Marginal pass · with warnings",
  no:"Does not pass",
  why:{
    left:"This order loses money. Make it positive first, then talk about anything else.",
    ship:"Freight, duty and customs are past 90 CNY.",
    dom:"The US leg is past 46 CNY.",
    rr:"Returns are past 10%. A downgrade adds about 6 points to every order the next month.",
    margin:"The margin is too thin. The biggest row is usually freight, not goods.",
    clean:"None of the three lines is crossed. What is left is whatever you typed."
  },
  askBtn:"Let the model add a note",
  againBtn:"Ask again",
  askedNote:"The free endpoint allows one reply per 45 seconds per network.",
  sending:"Thinking…",
  label:"A note from the model",
  disclaim:"This is a note, not the verdict. The table is.",
  errCors:"No connection. A network or an extension probably blocked the cross-origin request.",
  errLimit:"This IP just asked (one per 45 seconds). Wait and try again, or skip it; the verdict is in the table.",
  errOther:"The endpoint answered oddly.",
  promptSys:"You are a reviewer of cross-border e-commerce unit economics. Comment only on the figures given; introduce no facts, fees, policies or cases absent from them, and write \"unverified\" where you cannot tell. Do not alter any figure and do not propose a different verdict tier. Under 120 words, no Markdown, no encouragement, no revenue forecasts."
};

function el(id){return document.getElementById(id);}
function num(id,def){var n=el(id);if(!n)return def;var v=parseFloat(String(n.value).replace(/[, ]/g,""));return isFinite(v)?v:def;}
function f2(v){return (Math.round(v*100)/100).toFixed(2);}
function both(v){return '<td class="v '+(v<0?"neg":(v>0?"pos":""))+'">'+f2(v)+'</td><td class="v '+(v<0?"neg":(v>0?"pos":""))+'">'+f2(v/FX)+"</td>";}

function model(){
  var p=num("rk-p",0), g=num("rk-g",0), s=num("rk-s",0), m=num("rk-m",0), r=num("rk-r",0);
  var fee=p*RATE+FIX_USD*FX;
  var left=p-g-s-fee-m-r;
  return {p:p,g:g,s:s,m:m,r:r,fee:fee,left:left,margin:p>0?left/p*100:0,
          rr:num("rk-rr",0),dom:num("rk-dom",NaN)};
}

function readLines(d){
  var out=[],hit=[];
  var l=T.lines;
  out.push(check(d.s>90,l[0],f2(d.s)+" "+T.cny));
  if(d.s>90)hit.push("ship");
  if(isFinite(d.dom)){out.push(check(d.dom>46,l[1],f2(d.dom)+" "+T.cny));if(d.dom>46)hit.push("dom");}
  else out.push('<li><b>'+l[1][0]+'</b> '+(zh?"未填 → 这一条不判":"not filled → not judged")+'</li>');
  var bad=d.rr>10;
  out.push(check(bad,l[2],(d.rr.toFixed?d.rr.toFixed(1):d.rr)+"%"));
  if(bad)hit.push("rr");
  return {html:out.join(""),hit:hit};
}
function check(bad,line,val){
  return '<li><b>'+line[0]+'</b> '+val+' · '+(zh?"上限 ":"limit ")+line[1]+' → '+(bad?line[2]:(zh?"过":"clears"))+'</li>';
}

function tier(d,hits){
  if(d.left<=0||d.s>90)return "no";
  if(d.margin<15||d.rr>10||(isFinite(d.dom)&&d.dom>46))return "watch";
  return "ok";
}
function reason(d,hits){
  if(d.left<=0)return T.why.left;
  if(d.s>90)return T.why.ship;
  if(isFinite(d.dom)&&d.dom>46)return T.why.dom;
  if(d.rr>10)return T.why.rr;
  if(d.margin<15)return T.why.margin;
  return T.why.clean;
}

var asked=false, reply=null;

function render(){
  var box=el("rk-out");if(!box)return;
  var d=model();
  var L=readLines(d), t=tier(d,L.hit);
  var name=t==="ok"?T.ok:(t==="watch"?T.watch:T.no);
  var rows=[
    [T.linePrice,d.p],[T.lineGoods,-d.g],[T.lineShip,-d.s],
    [T.lineFee,-d.fee],[T.linePromo,-d.m],[T.lineRet,-d.r]
  ];
  var h='<table class="unit"><tr><th>'+T.head+'</th><th>'+T.cny+'</th><th>'+T.usd+'</th></tr>';
  for(var i=0;i<rows.length;i++)h+="<tr><td>"+rows[i][0]+"</td>"+both(rows[i][1])+"</tr>";
  h+='<tr class="total"><td>'+T.total+"</td>"+both(d.left)+"</tr></table>";
  h+='<p class="cap">'+(zh?"毛利率 ":"Margin ")+d.margin.toFixed(1)+"%。"+T.rate+"</p>";
  h+='<div class="exit"><div class="k">'+(zh?"事先定好的止损线":"Stop lines, fixed in advance")+'</div><ul>'+L.html+"</ul></div>";
  h+='<div class="verdict"><span class="pill '+t+'">'+name+'</span><p class="why">'+reason(d,L.hit)+"</p></div>";
  h+='<div class="rk-cta"><button type="button" class="btn" id="rk-ask">'+(asked?T.againBtn:T.askBtn)+'</button><span class="tip">'+(asked?T.askedNote:(zh?"免费，不用注册。它不参与判定。":"Free, no sign-up. It does not decide anything."))+"</span></div>";
  h+='<p class="model-wrap" id="rk-reply" aria-live="polite"></p>';
  box.innerHTML=h;
  if(reply){var rp=el("rk-reply");if(rp){rp.className="model-wrap";rp.innerHTML=reply;}}
  var b=el("rk-ask");
  if(b)b.addEventListener("click",ask);
}

function brief(d){
  return (zh?"售价 ":"Price ")+f2(d.p)+"; "+(zh?"货加包装 ":"goods+pack ")+f2(d.g)+"; "+
  (zh?"运关报 ":"freight+duty+customs ")+f2(d.s)+"; "+(zh?"平台抽成 ":"fee ")+f2(d.fee)+"; "+
  (zh?"推广月租 ":"ads+rent ")+f2(d.m)+"; "+(zh?"退货摊 ":"returns ")+f2(d.r)+"; "+
  (zh?"每单剩下 ":"left ")+f2(d.left)+"; "+(zh?"毛利率 ":"margin ")+d.margin.toFixed(1)+"%; "+
  (zh?"退货率 ":"returns ")+d.rr+"%; "+(zh?"美国境内 ":"US leg ")+(isFinite(d.dom)?f2(d.dom):(zh?"未填":"unset"))+".";
}

function ask(){
  var out=el("rk-reply");if(!out)return;
  var d=model();
  out.className="model-wrap busy";
  out.textContent=T.sending;
  var ctl=("AbortController"in window)?new AbortController():null;
  var to=ctl?setTimeout(function(){ctl.abort();},45000):null;
  fetch(ENDPOINT,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    signal:ctl?ctl.signal:undefined,
    body:JSON.stringify({model:MODEL,messages:[
      {role:"system",content:T.promptSys},
      {role:"user",content:(zh?"方向：停产窗户的替换五金件，跨境直发。数字：":"Idea: replacement hardware for discontinued windows, shipped direct. Figures: ")+brief(d)}
    ]})
  }).then(function(res){
    return res.text().then(function(txt){
      if(to)clearTimeout(to);
      var data=null;try{data=JSON.parse(txt);}catch(e){}
      var line="";
      if(data&&data.choices&&data.choices[0]&&data.choices[0].message)line=data.choices[0].message.content||"";
      else if(res.status===402||res.status===429)line=T.errLimit;
      else line=line||T.errOther;
      out.className="model-wrap";
      reply='<span class="who">'+T.label+"</span> "+escapeHtml(line||"")+' <span class="tip">'+T.disclaim+"</span>";
      out.innerHTML=reply;
    });
  }).catch(function(){
    if(to)clearTimeout(to);
    out.className="model-wrap";
    out.textContent=T.errCors+" "+T.disclaim;
  });
  asked=true;
  var b=el("rk-ask");if(b)b.textContent=T.againBtn;
  var tip=out.parentNode?out.parentNode.querySelector(".tip"):null;
  if(tip)tip.textContent=T.askedNote;
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}

var ids=["rk-p","rk-g","rk-s","rk-m","rk-r","rk-rr","rk-dom"];
for(var i=0;i<ids.length;i++){
  var n=el(ids[i]);
  if(n)n.addEventListener("input",render);
}
render();
})();
