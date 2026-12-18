/* On The Rocks – the site's own visit counter. No cookies, no third parties.
   A visitor is a random ID kept in this browser only. Visits from a device where you've
   logged in to /admin are not counted. Read the results on /admin → Site analytics. */
(function(){
  var noop=function(){};window.otrTrack=noop;
  try{
    var ls=window.localStorage,ss=window.sessionStorage;
    if(ls.getItem('otr_notrack')==='1')return;
    if(navigator.webdriver&&ls.getItem('otr_forcetrack')!=='1')return;   // skip automated browsers
    var rnd=function(){var a=new Uint8Array(9);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(b){return('0'+b.toString(36)).slice(-2)}).join('')};
    var now=Date.now(),isNew=0,vid=ls.getItem('otr_vid');
    if(!vid){vid=rnd();ls.setItem('otr_vid',vid);isNew=1}
    var sid=ss.getItem('otr_sid'),last=+ls.getItem('otr_last')||0;
    var vc=+ls.getItem('otr_vc')||0;
    if(!sid||now-last>30*60e3||!vc){sid=rnd();ss.setItem('otr_sid',sid);vc++;ls.setItem('otr_vc',String(vc))}   // vc = this browser's visit number
    ls.setItem('otr_last',String(now));
    window.otrVid=vid;
    var send=function(t,d){try{
      var b={t:t,v:vid,s:sid};for(var k in d)b[k]=d[k];
      var body=JSON.stringify(b);ls.setItem('otr_last',String(Date.now()));
      if(navigator.sendBeacon&&navigator.sendBeacon('/api/collect-v',new Blob([body],{type:'text/plain'})))return;
      fetch('/api/collect-v',{method:'POST',body:body,keepalive:true,headers:{'Content-Type':'text/plain'}}).catch(noop);
    }catch(e){}};
    window.otrTrack=send;
    var q=new URLSearchParams(location.search);
    send('pv',{p:location.pathname,n:isNew,k:vc,r:document.referrer||'',u:q.get('utm_source')||q.get('ref')||''});
  }catch(e){}
})();
