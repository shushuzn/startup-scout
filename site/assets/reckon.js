/* 成算 · 首页试算块。只依赖本页 DOM，不发除模型端点以外的任何请求。
   结论由下面的算式给；模型那一句是补充说明，不参与判定。 */
(function(){
"use strict";

var FX=6.71, RATE=0.127, FIX_USD=0.40;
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
    ["运费、关税与报关","90 元","该条件下直发方案不成立"],
    ["美国境内段","46 元","该条件下代发方案不成立，整个方向也应放弃"],
    ["退货率 / 当月未达成个案","10% / 2 次","当月应暂停销售并重新复盘"]
  ],
  rate:"上述结果尚未计入提现环节产生的损耗，实际到手金额通常约为销售额的 80–85%，而不是 100%。",
  be:"盈亏平衡售价",
  promoCap:"可承受推广与月租",
  ok:"通过",
  watch:"边际通过 · 需注意",
  no:"不通过",
  why:{
    left:"当前填写的单笔数据计算结果为亏损，应当先调整售价或成本结构，使结余转为正数之后再继续评估。",
    ship:"运费、关税与报关费用合计已经超过 90 元的止损上限，因此该方案在当前条件下不应继续推进。",
    dom:"美国境内段运费已经超过 46 元的止损上限，因此代发方案在当前条件下不成立，该方向应整体放弃。",
    rr:"退货率已经超过 10% 的止损上限，一旦账户评级因此下降，次月每单成本预计还会增加约 6 个百分点。",
    margin:"当前毛利率低于预设的 15% 边际标准，而主要成本来自运费而非货品本身，因此该单仅能视为边际通过。",
    clean:"三项止损线均未被触及，最终结余金额取决于你所填写的各项数据是否完整准确。"
  },
  askBtn:"获取模型补充说明",
  againBtn:"再次请求",
  askedNote:"同一页面每 45 秒可以请求一次补充说明。",
  sending:"正在生成补充说明，请稍候…",
  label:"模型补充说明",
  disclaim:"以上内容仅为补充说明，不构成正式结论。",
  errCors:"请求未能成功连接，可能是网络环境或浏览器扩展拦截了本次请求。",
  errLimit:"此前已经请求过一次补充说明，同一页面每 45 秒只能请求一次，正式结论仍以上方显示为准。",
  errOther:"接口返回的内容格式异常，暂时无法生成补充说明。",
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
    ["Freight, duty and customs","90 CNY","the direct-ship option does not hold under these conditions"],
    ["US domestic leg","46 CNY","the fulfilment option does not hold and the idea should be abandoned"],
    ["Return rate / unresolved cases in a month","10% / 2","sales should be paused for the month and reviewed again"]
  ],
  rate:"The calculation does not include losses arising at withdrawal, so actual proceeds are normally about 80–85% of sales rather than 100%.",
  be:"Break-even price",
  promoCap:"Max promo + rent",
  ok:"Passes",
  watch:"Marginal pass · warning",
  no:"Does not pass",
  why:{
    left:"The single order entered currently produces a loss, so the price or cost structure should be adjusted until the net result becomes positive before the idea is evaluated further.",
    ship:"Freight, duty and customs already exceed the 90 CNY stop limit, so the option should not proceed under the current conditions.",
    dom:"The US domestic leg already exceeds the 46 CNY stop limit, so the fulfilment option does not hold under the current conditions and the idea should be abandoned.",
    rr:"The return rate already exceeds the 10% stop limit, and if the account rating falls as a result, cost per order is likely to rise by about 6 percentage points in the following month.",
    margin:"Gross margin is below the 15% marginal threshold we set, and because freight rather than goods is the main cost, the order qualifies only as a marginal pass.",
    clean:"None of the three stop lines has been crossed, and the final net result depends on whether the figures entered are complete and accurate."
  },
  askBtn:"Get a model note",
  againBtn:"Request again",
  askedNote:"One supplementary note may be requested every 45 seconds on this page.",
  sending:"Generating the supplementary note, please wait…",
  label:"Model note",
  disclaim:"The text above is a supplementary note only and does not constitute the verdict.",
  errCors:"The connection failed, possibly because the network or a browser extension blocked the request.",
  errLimit:"A note has already been requested; one request is allowed every 45 seconds, and the verdict is shown above.",
  errOther:"The endpoint returned a response in an unexpected format, so no supplementary note can be generated.",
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
  var maxPromo=p-g-s-r-fee;
  var be=(g+s+m+r+FIX_USD*FX)/(1-RATE);
  return {p:p,g:g,s:s,m:m,r:r,fee:fee,left:left,margin:p>0?left/p*100:0,
          maxPromo:maxPromo,be:be,
          rr:num("rk-rr",0),dom:num("rk-dom",NaN)};
}

function readLines(d){
  var out=[],hit=[];
  var l=T.lines;
  out.push(check(d.s>90,l[0],f2(d.s)+" "+T.cny));
  if(d.s>90)hit.push("ship");
  if(isFinite(d.dom)){out.push(check(d.dom>46,l[1],f2(d.dom)+" "+T.cny));if(d.dom>46)hit.push("dom");}
  else out.push('<li><b>'+l[1][0]+'</b> '+(zh?"该项没有填写，因此本次不校验该指标":"This item was left blank, so the check has been skipped")+'</li>');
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
  h+='<p class="cap">'+T.be+" "+f2(d.be)+" "+T.cny+" · "+T.promoCap+" "+f2(d.maxPromo)+" "+T.cny+"</p>";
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

function initMcpTabs(){
  var tabs=document.querySelectorAll("[data-mcp-tab]");
  for(var i=0;i<tabs.length;i++){
    tabs[i].addEventListener("click",function(){
      var target=this.getAttribute("data-mcp-tab");
      var all=document.querySelectorAll("[data-mcp-tab]");
      for(var j=0;j<all.length;j++){
        var on=all[j].getAttribute("data-mcp-tab")===target;
        all[j].classList.toggle("is-active",on);
        all[j].setAttribute("aria-selected",on?"true":"false");
      }
      var panels=document.querySelectorAll("[data-mcp-panel]");
      for(var k=0;k<panels.length;k++){
        panels[k].classList.toggle("is-active",panels[k].getAttribute("data-mcp-panel")===target);
      }
    });
  }
}
initMcpTabs();
})();
