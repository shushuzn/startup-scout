/* 成算 · MCP 控制台标签切换。 */
(function(){
"use strict";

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
