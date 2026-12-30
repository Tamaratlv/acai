/* כפתור וואטסאפ בדפי האסאי: טופס קצר ששומר ליד ואז פותח וואטסאפ עם הודעה מוכנה.
   אם השמירה נכשלת, הוואטסאפ נפתח בכל מקרה והפרטים מופיעים בהודעה. */
(function(){
  var API='https://script.google.com/macros/s/AKfycbwTp5VJP7cMUxg4rPXqlbgYSiwg1_2rxRIXakWfyyNbvhPGIt4eN7dR3T56Cac3kr_B5w/exec';
  var links=document.querySelectorAll('a.wa[href*="wa.me/972538247255"]');
  if(!links.length||!window.HTMLDialogElement||!Element.prototype.attachShadow)return;
  var host=document.createElement('div');document.body.appendChild(host);
  var root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>*{box-sizing:border-box}dialog{direction:rtl;font-family:Almoni,Heebo,Arial,sans-serif;color:#4b1f5e;border:0;border-radius:22px;padding:24px 20px 20px;width:min(400px,calc(100vw - 28px));box-shadow:0 20px 60px rgba(0,0,0,.4)}dialog::backdrop{background:rgba(50,15,65,.65)}h2{margin:0 0 14px;padding-left:40px;font-size:25px;line-height:1.15}label{display:block;font-size:17px;font-weight:700;margin-bottom:10px}input{display:block;width:100%;margin-top:3px;font:inherit;font-weight:400;font-size:17px;color:#4b1f5e;background:#f3eaf7;border:2px solid #b590c6;border-radius:14px;padding:10px 14px;outline:none;text-align:right}input:focus{border-color:#632b6f;background:#fff;box-shadow:0 0 0 4px rgba(242,184,41,.45)}input[aria-invalid=true]{border-color:#c0392b}button{font:inherit;cursor:pointer;border:0}button:focus-visible{outline:3px solid #632b6f;outline-offset:2px}.go{width:100%;margin-top:4px;background:#eaaf31;color:#4b1f5e;font-size:20px;font-weight:800;border-radius:40px;padding:13px}.x{position:absolute;top:12px;left:12px;width:40px;height:40px;border-radius:50%;background:#f3eaf7;color:#4b1f5e;font-size:24px;line-height:1}.err{color:#c0392b;font-size:16px;min-height:22px;margin:0}</style>'+
    '<dialog aria-labelledby="t"><button type="button" class="x" aria-label="סגירה">×</button><h2 id="t">כמה פרטים וממשיכים לוואטסאפ</h2><form novalidate>'+
    '<label>שם<input name="name" autocomplete="name" maxlength="60"></label>'+
    '<label>שם העסק<input name="business" autocomplete="organization" maxlength="60"></label>'+
    '<label>עיר<input name="city" autocomplete="address-level2" maxlength="60"></label>'+
    '<label>טלפון<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20"></label>'+
    '<p class="err" role="alert"></p><button class="go" type="submit">המשך לוואטסאפ</button></form></dialog>';
  var dlg=root.querySelector('dialog'),f=root.querySelector('form'),err=root.querySelector('.err'),sent='';
  var msg={name:'איך קוראים לך?',business:'מה שם העסק?',city:'באיזו עיר העסק?',phone:'נראה שחסרה ספרה בטלפון'};
  links.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();err.textContent='';dlg.showModal();});});
  root.querySelector('.x').addEventListener('click',function(){dlg.close();});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
  f.addEventListener('submit',function(e){
    e.preventDefault();err.textContent='';
    var d={},bad=null;
    ['name','business','city','phone'].forEach(function(k){
      var i=f.elements.namedItem(k),v=i.value.trim(),ok=k==='phone'?v.replace(/\D/g,'').length>=9:v.length>1;
      d[k]=v;i.setAttribute('aria-invalid',!ok);if(!ok&&!bad)bad=i;
    });
    if(bad){err.textContent=msg[bad.name];bad.focus();return;}
    var body=JSON.stringify({name:d.name,business:d.business,phone:d.phone,email:'',city:d.city,website:'',type:'פנייה בוואטסאפ'});
    if(body!==sent){sent=body;fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body,keepalive:true}).catch(function(){sent='';});}
    var url='https://wa.me/972538247255?text='+encodeURIComponent('היי אפרת, כאן '+d.name+' מ'+d.business+' ב'+d.city+'. אשמח לקבל פרטים על האסאי. הטלפון שלי: '+d.phone);
    dlg.close();
    var w=window.open(url,'_blank');if(w)w.opener=null;else location.href=url;
  });
})();
