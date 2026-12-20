/* 成算 · 首页试算块。只依赖本页 DOM，不发除模型端点以外的任何请求。
   结论由下面的算式给；模型那一句是补充说明，不参与判定。 */
(function(){
"use strict";

var FX=6.7227, RATE=0.127, FIX_USD=0.40;
var ENDPOINT="https://text.pollinations.ai/openai";
var MODEL="openai";
var zh=(document.documentElement.getAttribute("lang")||"").toLowerCase().indexOf("zh")===0;

var T=zh?{
  head:"单笔测算（按所填数据）",
  cny:"人民币",
  usd:"美元",
  linePrice:"售价",
  lineGoods:"货品与包装",
  lineShip:"运费、关税与报关",
  lineFee:"平台佣金 12.7% + 0.40 美元/单",
  linePromo:"推广与月租分摊",
  lineRet:"退货成本分摊",
  total:"结余",
  lines:[
    ["运费、关税与报关","90 元","直发方案不成立"],
    ["美国境内段","46 元","代发方案不成立，该方向整体不成立"],
    ["退货率 / 当月未达成个案","10% / 2 次","当月暂停销售并复盘"]
  ],
  rate:"未计入提现损耗。实际到手约为 80–85%，并非 100%。",
  ok:"通过",
  watch:"边际通过 · 需注意",
  no:"不通过",
  why:{
    left:"该单为亏损，须先转为正结余。",
    ship:"运费、关税与报关合计超过 90 元。",
    dom:"美国境内段超过 46 元。",
    rr:"退货率超过 10%。评级下降后，次月每单成本约增加 6 个百分点。",
    margin:"毛利过低。主要成本为运费，而非货品。",
    clean:"三项止损线均未触及。结余金额取决于所填数据。"
  },
  askBtn:"获取模型补充说明",
  againBtn:"再次请求",
  askedNote:"每 45 秒可请求一次。",
  sending:"生成中…",
  label:"模型补充说明",
  disclaim:"仅为补充说明，不构成结论。",
  errCors:"连接失败，可能由网络或浏览器扩展拦截。",
  errLimit:"已请求过一次，每 45 秒可请求一次。结论见上方。",
  errOther:"接口返回异常。",
  promptSys:"你是跨境电商单位经济的复核助手。只依据用户给出的数字补充说明，不得引入任何未出现在这些数字里的事实、费率、政策或案例；判断不了的地方写“未核实”。不得改动表中数字，不得给出新的结论档位。不超过 120 字，中文，不用 Markdown，不写鼓励语，不预测收入。"
}: {
  head:"Single-order calculation (figures entered)",
  cny:"CNY",
  usd:"USD",
  linePrice:"Price",
  lineGoods:"Goods + packaging",
  lineShip:"Freight + duty + customs",
  lineFee:"Platform fee 12.7% + $0.40 per order",
  linePromo:"Advertising and rent allocated per order",
  lineRet:"Returns per order",
  total:"Net result",
  lines:[
    ["Freight, duty and customs","90 CNY","the direct-ship option fails"],
    ["US domestic leg","46 CNY","the fulfilment option fails, and with it the idea"],
    ["Return rate / unresolved cases in a month","10% / 2","pause sales for the month and review"]
  ],
  rate:"Withdrawal losses are not included. Net proceeds are approximately 80–85%, not 100%.",
  ok:"Passes",
  watch:"Marginal pass · warning",
  no:"Does not pass",
  why:{
    left:"This order is a loss. Return it to positive first.",
    ship:"Freight, duty and customs exceed 90 CNY.",
    dom:"The US domestic leg exceeds 46 CNY.",
    rr:"Returns exceed 10%. A rating downgrade adds about 6 percentage points of cost per order in the following month.",
    margin:"Gross margin is too low; freight, not goods, is the main cost.",
    clean:"No stop line is crossed. The net result depends on the figures entered."
  },
  askBtn:"Get a model note",
  againBtn:"Request again",
  askedNote:"One request every 45 seconds.",
  sending:"Generating…",
  label:"Model note",
  disclaim:"Supplementary note only; not the verdict.",
  errCors:"Connection failed; the network or an extension may have blocked it.",
  errLimit:"Already requested. One request every 45 seconds. The verdict is shown above.",
  errOther:"The endpoint returned an unexpected response.",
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
  else out.push('<li><b>'+l[1][0]+'</b> '+(zh?"未填 → 不校验该项":"not filled → not checked")+'</li>');
  var bad=d.rr>10;
  out.push(check(bad,l[2],(d.rr.toFixed?d.rr.toFixed(1):d.rr)+"%"));
  if(bad)hit.push("rr");
  return {html:out.join(""),hit:hit};
}
function check(bad,line,val){
  return '<li><b>'+line[0]+'</b> '+val+' · '+(zh?"上限 ":"limit ")+line[1]+' → '+(bad?line[2]:(zh?"通过":"passes"))+'</li>';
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
  h+='<div class="exit"><div class="k">'+(zh?"预定的止损线":"Stop lines (set in advance)")+'</div><ul>'+L.html+"</ul></div>";
  h+='<div class="verdict"><span class="pill '+t+'">'+name+'</span><p class="why">'+reason(d,L.hit)+"</p></div>";
  h+='<div class="rk-cta"><button type="button" class="btn" id="rk-ask">'+(asked?T.againBtn:T.askBtn)+'</button><span class="tip">'+(asked?T.askedNote:(zh?"免费，无需注册，不参与判定。":"Free, no registration required. It does not affect the verdict."))+"</span></div>";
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
      {role:"user",content:(zh?"数字：":"Figures: ")+brief(d)}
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
