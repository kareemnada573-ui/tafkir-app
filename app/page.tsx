 "use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "kareemnada573@gmail.com";
const DOCTOR_WHATSAPP = "201029911411";
const DOCTOR_PIN = "23092701";
const PRIMARY = "#1B2A4A";
const GOLD = "#C9A227";
const BG = "#F7F3EB";
const AXES = [
  { name: "قياس العقل", points: ["التركيز","الذاكرة العاملة","المرونة المعرفية","التفكير النقدي","حل المشكلات","اتخاذ القرار","التشوهات المعرفية","التفكير الكارثي","التعميم","التخطيط","التنظيم","سرعة المعالجة","الإبداع","التفكير التحليلي","الوعي المعرفي"] },
  { name: "الشخصية", points: ["الانفتاح","الضمير والانضباط","الانبساط","المقبولية","الثبات الانفعالي","الثقة بالنفس","الحزم","التعاطف","المسؤولية","المثابرة","التكيف","القيادة","التواصل","القيم","الاستقلالية"] },
  { name: "المشكلات الجوهرية", points: ["القلق","الاكتئاب","الغضب","الخوف","الإجهاد","التسويف","ضعف تقدير الذات","العلاقات","النوم","الشعور بالذنب","الوسواس","الصدمة","الإدمان السلوكي","فقدان المعنى","جلد الذات"] },
];
const ALL_POINTS: {axis:string, point:string, qs:string[]}[] = [];
AXES.forEach(a => a.points.forEach(p => {
  ALL_POINTS.push({ axis: a.name, point: p, qs: [
    `هل تشعر أن ${p} يعطّل يومك ويؤثر على تركيزك؟`,
    `هل تجد صعوبة متكررة بسبب ${p} في عملك أو علاقاتك؟`,
    `هل تفكر كثيراً في ${p} ولا تستطيع إيقاف هذا التفكير؟`
  ]});
}));
const LABELS = ["أبدا","نادرا","أحيانا","غالبا","دائما"];
const NUTRITION: any = { "التركيز": "أوميجا 3، بيض، مكسرات، مياه", "الاكتئاب": "فيتامين D، ماغنسيوم، خضار ورقي", "القلق": "تقليل كافيين، بابونج، ماغنسيوم", "النوم": "موز، حليب، تقليل سكر بالليل", "الغضب": "ماغنسيوم، مياه، تقليل سكر", "الإجهاد": "ماغنسيوم، خضار، نوم كافي" };
function scoreOf(sum:number){ return Math.round(((sum-3)/12)*100); }
function statusOf(s:number){ return s<40 ? {t:"جيد", c:"#16A34A", bg:"#DCFCE7"} : s<70 ? {t:"يحتاج انتباه", c:"#CA8A04", bg:"#FEF9C3"} : {t:"مشكلة جوهرية", c:"#DC2626", bg:"#FEE2E2"}; }
const inputStyle = {padding:12,borderRadius:8,border:"1px solid #D1CFC7",background:"#fff",fontSize:16,width:"100%",boxSizing:"border-box" as const};
const labelStyle = {fontWeight:"bold" as const, fontSize:14, marginBottom:2, display:"block" as const, color:PRIMARY};

export default function Home(){
  const [view,setView] = useState<"home"|"test"|"thanks"|"result"|"report"|"dash"|"pin">("home");
  const [form,setForm] = useState({name:"",age:"",weight:"",height:"",sleep:"",sport:"نعم",smoking:"لا",caffeine:"متوسط",sugar:"متوسط"});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [selected,setSelected] = useState<any>(null);
  const [pinInput,setPinInput] = useState("");
  const [pinOk,setPinOk] = useState(false);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const results = useMemo(()=>{
    if(selected) return selected.results || [];
    if(answers.length<135) return [];
    const out:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, raw:sum, score: scoreOf(sum)}); });
    return out;
  },[answers,selected]);
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const strengths = results.filter(r=>r.score<40);
  const suffering = results.filter(r=>r.score>=70);
  const displayForm:any = selected ? selected.form : form;
  const displayBmi = selected ? selected.bmi : bmi;
  const displayBmiText = !displayBmi ? "" : Number(displayBmi)<18.5 ? "نحافة" : Number(displayBmi)<25 ? "طبيعي" : Number(displayBmi)<30 ? "زيادة وزن" : "سمنة";
  const mindTop = results.filter(r=>r.axis==="قياس العقل").sort((a,b)=>b.score-a.score).slice(0,3);
  const persTop = results.filter(r=>r.axis==="الشخصية").sort((a,b)=>b.score-a.score).slice(0,3);
  const psychTop = results.filter(r=>r.axis==="المشكلات الجوهرية").sort((a,b)=>b.score-a.score).slice(0,3);

  const physio:string[]=[];
  if(results.find(r=>r.point==="التركيز")?.score>=70 && Number(displayForm.sleep)<6) physio.push("قلة النوم بتضرب التركيز والذاكرة، وبتخليك تنسى وتتشتت بسرعة");
  if(results.find(r=>r.point==="الاكتئاب")?.score>=70 && Number(displayBmi)>=30) physio.push("الوزن الزايد بيأثر على المزاج والطاقة، وتحسين الوزن هيساعد المزاج");
  if(displayForm.caffeine==="عالي" && results.find(r=>r.point==="القلق")?.score>=70) physio.push("الكافيين العالي بيزود القلق والتوتر وبيبوظ النوم");
  if(displayForm.sugar==="عالي" && results.find(r=>r.point==="النوم")?.score>=70) physio.push("السكريات بالليل بتبوظ النوم وبتخلي عقلك مشوش تاني يوم");
  if(displayForm.smoking==="نعم") physio.push("التدخين بيزود القلق والإجهاد وبيأثر على النوم والتركيز");
  if(physio.length===0) physio.push("المؤشرات الفسيولوجية متوازنة نسبياً حسب بياناتك");

  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    const tempResults:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); tempResults.push({...p, raw:sum, score: scoreOf(sum)}); });
    saved.push({form:{...form}, bmi, date:new Date().toLocaleDateString("ar-EG"), results:tempResults, top3:[...tempResults].sort((a,b)=>b.score-a.score).slice(0,3)});
    localStorage.setItem("tafkir", JSON.stringify(saved));
  }
  function validateForm(){
    if(!form.name.trim()) return "من فضلك اكتب الاسم";
    if(!form.age.trim()) return "من فضلك اكتب السن";
    if(Number(form.age)<=0 || Number(form.age)>120) return "السن غير صحيح";
    if(!form.weight.trim()) return "من فضلك اكتب الوزن بالكيلو";
    if(!form.height.trim()) return "من فضلك اكتب الطول بالسم";
    if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات النوم";
    if(Number(form.sleep)<0 || Number(form.sleep)>24) return "عدد ساعات النوم غير صحيح";
    return "";
  }
  function deleteReport(idx:number){
    if(!confirm("هل أنت متأكد من حذف هذا التقرير نهائياً؟")) return;
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    saved.splice(idx,1);
    localStorage.setItem("tafkir", JSON.stringify(saved));
    setView("home"); setTimeout(()=>setView("dash"),50);
  }
  async function sendWhatsApp(){
    setSending(true);
    const waText = `*تقرير جديد - العلاج بالتفكير*\n\nالاسم: ${form.name} - السن: ${form.age}\nBMI: ${bmi} - النوم: ${form.sleep} ساعات\n\nأهم مشاكل التفكير:\n${mindTop.map(r=>`- ${r.point} ${r.score}%`).join("\n")}\n\nأهم مشاكل الشخصية:\n${persTop.map(r=>`- ${r.point} ${r.score}%`).join("\n")}\n\nأهم المشكلات النفسية:\n${psychTop.map(r=>`- ${r.point} ${r.score}%`).join("\n")}\n\nالجوانب المؤثرة على العقل:\n${physio.join("\n")}\n\nالعلاج يتطلب الرجوع للخبير السلوكي د. محمد فتحي واتباع منهج 4 أسابيع`;
    window.open(`https://wa.me/${DOCTOR_WHATSAPP}?text=${encodeURIComponent(waText)}`, "_blank");
    try{ await fetch("https://formsubmit.co/ajax/" + DOCTOR_EMAIL, { method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"}, body: JSON.stringify({ name: form.name, email: DOCTOR_EMAIL, subject: "تقرير جديد - " + form.name, message: waText }) }); }catch{}
    setEmailSent(true); setSending(false);
  }

  // ===== صفحة النتيجة الجذابة للعميل =====
  if(view==="result"){
    const Bar = ({item}:any) => {
      const st = statusOf(item.score);
      return <div style={{background:"#fff",border:"1px solid #EDE6D6",borderRadius:12,padding:12,marginBottom:10}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <b style={{fontSize:15,color:PRIMARY}}>{item.point}</b>
          <span style={{background:st.bg,color:st.c,padding:"4px 10px",borderRadius:20,fontSize:12,fontWeight:"bold"}}>{st.t} • {item.score}%</span>
        </div>
        <div style={{background:"#F1EEDD",height:12,borderRadius:20,overflow:"hidden",marginTop:8}}>
          <div style={{width:`${item.score}%`,background:st.c,height:12,borderRadius:20}}></div>
        </div>
        <p style={{fontSize:13,color:"#666",margin:"8px 0 0"}}>{item.score>=70 ? `هذه النقطة تؤثر عليك بشكل واضح في يومك وتحتاج تدخل سريع` : item.score>=40 ? `هذه النقطة بدأت تؤثر عليك وتحتاج انتباه قبل ما تكبر` : `هذه النقطة عندك جيدة، وهي نقطة قوة نعتمد عليها`}</p>
      </div>
    };
    return <div dir="rtl" style={{maxWidth:760,margin:"auto",padding:16,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:14}} />
      {/* هيدر */}
      <div style={{background:PRIMARY,color:"#fff",padding:20,borderRadius:14,marginTop:12,textAlign:"center",borderBottom:`5px solid ${GOLD}`}}>
        <div style={{fontSize:28}}>🎯</div>
        <h1 style={{margin:"6px 0 2px",fontSize:22}}>نتيجتك ظهرت يا {displayForm.name}</h1>
        <p style={{margin:0,opacity:0.9}}>العلاج بالتفكير - منهج تغيير | 135 سؤال / 45 نقطة</p>
      </div>

      {/* بيانات العميل */}
      <div style={{background:"#fff",borderRadius:14,padding:16,marginTop:12,border:"1px solid #E5DCC8",boxShadow:"0 2px 10px rgba(0,0,0,0.05)"}}>
        <h3 style={{margin:"0 0 12px",color:PRIMARY}}>📋 بياناتك</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>الاسم</span><div style={{fontWeight:"bold"}}>{displayForm.name}</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>السن</span><div style={{fontWeight:"bold"}}>{displayForm.age} سنة</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>الطول / الوزن</span><div style={{fontWeight:"bold"}}>{displayForm.height} سم / {displayForm.weight} كجم</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>BMI</span><div style={{fontWeight:"bold"}}>{displayBmi} - {displayBmiText}</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>النوم</span><div style={{fontWeight:"bold"}}>{displayForm.sleep} ساعات</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>رياضة / تدخين</span><div style={{fontWeight:"bold"}}>{displayForm.sport} / {displayForm.smoking}</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>الكافيين</span><div style={{fontWeight:"bold"}}>{displayForm.caffeine}</div></div>
          <div style={{background:"#F7F3EB",padding:10,borderRadius:10}}><span style={{color:"#888",fontSize:12}}>السكريات</span><div style={{fontWeight:"bold"}}>{displayForm.sugar}</div></div>
        </div>
      </div>

      {/* التفكير */}
      <div style={{background:"#fff",borderRadius:14,padding:16,marginTop:12,borderTop:`4px solid ${PRIMARY}`}}>
        <h3 style={{margin:"0 0 4px",color:PRIMARY}}>🧠 أولاً: من حيث التفكير</h3>
        <p style={{margin:"0 0 12px",color:"#666",fontSize:13}}>أهم المشكلات اللي بتأثر على طريقة تفكيرك وقراراتك</p>
        {mindTop.map((r:any)=><Bar key={r.point} item={r} />)}
      </div>

      {/* الشخصية */}
      <div style={{background:"#fff",borderRadius:14,padding:16,marginTop:12,borderTop:`4px solid ${GOLD}`}}>
        <h3 style={{margin:"0 0 4px",color:PRIMARY}}>👤 ثانياً: من حيث شخصيتك</h3>
        <p style={{margin:"0 0 12px",color:"#666",fontSize:13}}>أهم النقاط اللي بتأثر على شخصيتك وتعاملك مع الناس</p>
        {persTop.map((r:any)=><Bar key={r.point} item={r} />)}
      </div>

      {/* المشكلات النفسية */}
      <div style={{background:"#fff",borderRadius:14,padding:16,marginTop:12,borderTop:"4px solid #DC2626"}}>
        <h3 style={{margin:"0 0 4px",color:PRIMARY}}>💔 ثالثاً: من حيث المشكلات النفسية</h3>
        <p style={{margin:"0 0 12px",color:"#666",fontSize:13}}>أهم المشكلات اللي بتعاني منها دلوقتي وبتعطل يومك</p>
        {psychTop.map((r:any)=><Bar key={r.point} item={r} />)}
      </div>

      {/* الجوانب المؤثرة على العقل */}
      <div style={{background:"#1B2A4A",color:"#fff",borderRadius:14,padding:16,marginTop:12}}>
        <h3 style={{margin:"0 0 8px"}}>⚡ رابعاً: الجوانب اللي بتأثر على عقلك وبتسبب تغيراتك السلوكية</h3>
        {physio.map((p,i)=><p key={i} style={{background:"rgba(255,255,255,0.1)",padding:10,borderRadius:8,margin:"6px 0"}}>• {p}</p>)}
        <div style={{background:"#fff",color:PRIMARY,borderRadius:10,padding:12,marginTop:12}}>
          <b>أعلى 3 مشكلات عندك بشكل عام:</b>
          <div style={{marginTop:8}}>{top3.map((r:any)=><div key={r.point} style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span>{r.point}</span><b style={{color:statusOf(r.score).c}}>{r.score}%</b></div>)}</div>
        </div>
      </div>

      {/* ملاحظة مهمة */}
      <div style={{background:"#FFF7D6",border:`2px solid ${GOLD}`,borderRadius:14,padding:16,marginTop:12,textAlign:"center"}}>
        <div style={{fontSize:26}}>⚠️</div>
        <h3 style={{margin:"6px 0",color:PRIMARY}}>ملاحظة مهمة جداً</h3>
        <p style={{lineHeight:1.8,fontSize:15,margin:0}}>
          العلاج يتطلب الرجوع إلى <b>الخبير السلوكي والتطويري د. محمد فتحي</b> بعرض هذا التقييم، واتباع <b>منهج تدريب سلوكي إرشادي من خلال 4 أسابيع</b> للتغلب على الظواهر التي تؤثر سلباً على تفكيرك وسلوكك وحياتك.
        </p>
        <p style={{fontSize:13,color:"#666",marginTop:8}}>هذا التقرير إرشادي أولي وليس تشخيصاً طبياً أو نفسياً.</p>
      </div>

      {/* أزرار */}
      <div style={{display:"flex",gap:10,marginTop:14}}>
        {!emailSent ? <button onClick={sendWhatsApp} disabled={sending} style={{flex:2,padding:14,background:"#25D366",color:"#fff",border:"none",borderRadius:10,fontSize:16,fontWeight:"bold"}}>{sending ? "جاري..." : "📲 إرسال تقريري للدكتور على واتساب"}</button> : <p style={{flex:2,background:"#DCFCE7",padding:14,borderRadius:10,textAlign:"center",color:"#16A34A",fontWeight:"bold"}}>تم فتح واتساب - دوس إرسال عشان يوصل ✅</p>}
        <button onClick={()=>window.print()} style={{flex:1,padding:14,background:PRIMARY,color:"#fff",border:"none",borderRadius:10}}>🖨️ طباعة</button>
      </div>
      <button onClick={()=>{setSelected(null); setView("home"); setStep(0); setAnswers([]);}} style={{width:"100%",padding:12,background:"#fff",border:"1px solid #ccc",borderRadius:10,marginTop:8}}>العودة للرئيسية</button>
      <p style={{textAlign:"center",color:"#888",marginTop:12}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
    </div>
  }

  if(view==="pin"){
    return <div dir="rtl" style={{maxWidth:400,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2 style={{color:PRIMARY}}>لوحة التحكم</h2>
      <input type="password" inputMode="numeric" value={pinInput} onChange={e=>setPinInput(e.target.value)} placeholder="ادخل الكود" style={inputStyle} />
      <button onClick={()=>{ if(pinInput===DOCTOR_PIN){ setPinOk(true); setView("dash"); } else alert("الكود غير صحيح"); }} style={{padding:12,background:PRIMARY,color:"#fff",border:"none",borderRadius:8,width:"100%",marginTop:10,fontSize:16}}>دخول</button>
      <button onClick={()=>setView("home")} style={{padding:12,background:"#fff",border:"1px solid #ccc",borderRadius:8,width:"100%",marginTop:8,fontSize:16}}>رجوع</button>
    </div>
  }
  if(view==="dash"){
    if(!pinOk) { setView("pin"); return null; }
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:820,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2 style={{color:PRIMARY}}>لوحة التحكم</h2>
      <p style={{background:"#D1FADF",padding:10,borderRadius:8}}>التقارير بتوصلك على واتساب 01029911411 وعلى إيميل {DOCTOR_EMAIL}</p>
      <button onClick={()=>{setSelected(null); setView("home");}}>رجوع</button>
      {saved.length===0 && <p>لا توجد تقارير على هذا الجهاز بعد.</p>}
      {saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #E5DCC8",background:"#fff",padding:12,margin:10,borderRadius:10}}>
        <b>{s.form.name}</b> - {s.form.age} سنة - BMI {s.bmi} - {s.date}<br/>أعلى مؤشر: {s.top3?.[0]?.point} {s.top3?.[0]?.score}%
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <button onClick={()=>{setSelected(s); setView("result");}} style={{padding:10,background:PRIMARY,color:"#fff",border:"none",borderRadius:8,flex:1}}>عرض التقرير</button>
          <button onClick={()=>{ const txt = `تقرير ${s.form.name}\n${s.results.map((r:any)=>r.point+": "+r.score+"%").join("\n")}`; window.open(`https://wa.me/${DOCTOR_WHATSAPP}?text=${encodeURIComponent(txt)}`,"_blank"); }} style={{padding:10,background:"#25D366",color:"#fff",border:"none",borderRadius:8,flex:1}}>واتساب</button>
          <button onClick={()=>deleteReport(i)} style={{padding:10,background:"#B42318",color:"#fff",border:"none",borderRadius:8}}>حذف</button>
        </div>
      </div>)}
    </div>
  }
  if(view==="report"){
    return <div dir="rtl" style={{maxWidth:850,margin:"auto",padding:20,fontFamily:"sans-serif",background:"#fff"}}>
      <h2>تقرير مفصل - {displayForm.name}</h2>
      <button onClick={()=>window.print()} style={{background:PRIMARY,color:"#fff",padding:12,border:"none",borderRadius:8}}>طباعة</button>
      <button onClick={()=>{setSelected(null); setView("dash");}} style={{marginRight:10,padding:12}}>لوحة التحكم</button>
      {AXES.map(ax=><div key={ax.name}><h4>{ax.name}</h4>{results.filter(r=>r.axis===ax.name).map((r:any)=><div key={r.point} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><span style={{width:130}}>{r.point}</span><div style={{flex:1,background:"#EEE",borderRadius:6,overflow:"hidden"}}><div style={{width:`${r.score}%`,background:statusOf(r.score).c,height:18}}></div></div><span>{r.score}%</span></div>)}</div>)}
      <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="توصية المعالج..." style={{width:"100%",height:100,padding:10,borderRadius:8}} />
    </div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:PRIMARY,color:"#fff",padding:20,borderRadius:12,marginTop:10,borderBottom:`4px solid ${GOLD}`}}><h2 style={{margin:0}}>شكراً لك يا {form.name}!</h2><p style={{margin:0}}>أنجزت 45 نقطة - 135 سؤال بصدق وشجاعة</p></div>
      <div style={{background:"#fff",border:`1px solid ${GOLD}`,padding:20,borderRadius:12,marginTop:20}}>
        <h3 style={{color:PRIMARY}}>أنت عملت أهم خطوة في رحلة التغيير</h3>
        <p>مجرد إنك واجهت أفكارك وجاوبت بصدق، ده معناه إن عقلك بدأ يتغير فعلاً.</p>
        <button onClick={()=>setView("result")} style={{padding:16,background:PRIMARY,color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:18,fontWeight:"bold"}}>🎯 عرض النتيجة</button>
        <p style={{fontSize:13,color:"#888"}}>هتشوف نتيجتك كاملة بشكل جذاب ومفصل</p>
      </div>
    </div>
  }
  if(view==="test"){
    const point = ALL_POINTS[step];
    const qIndex = answers.length % 3;
    const currentQ = point.qs[qIndex];
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <p style={{marginTop:16}}>النقطة {step+1} من 45 - {point.axis} - {point.point} - السؤال {qIndex+1} من 3</p>
      <div style={{background:"#E5DCC8",height:10,borderRadius:5}}><div style={{width:`${((step)/45)*100}%`,background:PRIMARY,height:10,borderRadius:5}}></div></div>
      <div style={{background:"#fff",border:"1px solid #E5DCC8",padding:20,borderRadius:12,marginTop:20}}>
        <h3 style={{fontSize:18,lineHeight:1.6}}>{currentQ}</h3>
        {LABELS.map((l,i)=><button key={l} onClick={()=>{
          const na=[...answers,i+1]; setAnswers(na); if(na.length%3===0){ if(step+1>=45){ save(); setView("thanks"); } else setStep(step+1); }
        }} style={{display:"block",width:"100%",padding:14,marginBottom:8,borderRadius:8,border:"1px solid #D1CFC7",background:"#fff",cursor:"pointer",fontSize:16,textAlign:"right"}}>{i+1} - {l}</button>)}
      </div>
    </div>
  }
  return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
    <img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
    <div style={{background:PRIMARY,color:"#fff",padding:12,borderRadius:12,textAlign:"center",marginTop:10,borderBottom:`4px solid ${GOLD}`}}><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div>
    <h1 style={{textAlign:"center",margin:"12px 0 4px",color:PRIMARY}}>العلاج بالتفكير - منهج تغيير</h1>
    <p style={{textAlign:"center",marginTop:0,color:"#5A5A5A"}}>من فوضى الأفكار.. لهدوء العقل - 135 سؤال / 45 نقطة / 3 محاور</p>
    <div style={{display:"flex",flexDirection:"column",gap:12,background:"#fff",padding:16,borderRadius:12,border:"1px solid #E5DCC8"}}>
      <div><label style={labelStyle}>اسم العميل *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>السن *</label><input value={form.age} onChange={e=>setForm({...form,age:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>الوزن بالكيلو *</label><input value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>الطول بالسم *</label><input value={form.height} onChange={e=>setForm({...form,height:e.target.value})} style={inputStyle} />{bmi && <p>BMI: {bmi} - {bmiText}</p>}</div>
      <div><label style={labelStyle}>عدد ساعات النوم *</label><input value={form.sleep} onChange={e=>setForm({...form,sleep:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>تمارس رياضة؟</label><select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} style={inputStyle}><option>نعم</option><option>لا</option></select></div>
      <div><label style={labelStyle}>هل تدخن؟</label><select value={form.smoking} onChange={e=>setForm({...form,smoking:e.target.value})} style={inputStyle}><option>لا</option><option>نعم</option></select></div>
      <div><label style={labelStyle}>الكافيين</label><select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option><option>لا يوجد</option></select></div>
      <div><label style={labelStyle}>الإقبال على السكريات</label><select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option></select></div>
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setSelected(null); setStep(0); setAnswers([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:PRIMARY,color:"#fff",border:"none",borderRadius:10,fontSize:16}}>ابدأ تقييماً جديداً</button>
      <button onClick={()=>setView("pin")} style={{padding:12,background:"#fff",border:`1px solid ${PRIMARY}`,borderRadius:10,fontSize:16,color:PRIMARY}}>لوحة التحكم</button>
    </div>
    <p style={{textAlign:"center",marginTop:20,color:"#666"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
  </div>
}
