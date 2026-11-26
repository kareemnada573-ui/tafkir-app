"use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "drmohamed84@gmail.com";
const QUESTIONNAIRE_NAME = "مقياس العلاج بالتفكير - نسخة الأطفال v1.0";
const AXES = [
  { name: "قياس العقل", points: ["التركيز","الذاكرة العاملة","المرونة المعرفية","التفكير النقدي","حل المشكلات","اتخاذ القرار","التشوهات المعرفية","التفكير الكارثي","التعميم","التخطيط","التنظيم","سرعة المعالجة","الإبداع","التفكير التحليلي","الوعي المعرفي"] },
  { name: "الشخصية", points: ["الانفتاح","الضمير والانضباط","الانبساط","المقبولية","الثبات الانفعالي","الثقة بالنفس","الحزم","التعاطف","المسؤولية","المثابرة","التكيف","القيادة","التواصل","القيم","الاستقلالية"] },
  { name: "المشكلات الجوهرية", points: ["القلق","الاكتئاب","الغضب","الخوف","الإجهاد","التسويف","ضعف تقدير الذات","العلاقات","النوم","الشعور بالذنب","الوسواس","الصدمة","الإدمان السلوكي","فقدان المعنى","جلد الذات"] },
];
const SENSORY = ["الحساسية للصوت والضوء","التمسك بالروتين","صعوبة فهم التلميحات الاجتماعية"];
const ALL_POINTS: {axis:string, point:string, qs:string[]}[] = [];
AXES.forEach(a => a.points.forEach(p => {
  ALL_POINTS.push({ axis: a.name, point: p, qs: [
    `هل يظهر سلوك ${p} عند الطفل بشكل يعطل يومه؟`,
    `هل يتكرر سلوك ${p} في البيت والمدرسة؟`,
    `هل يصعب على الطفل إيقاف التفكير أو السلوك المرتبط بـ ${p}؟`
  ]});
}));
const LABELS = ["أبدا (0)","نادرا (1)","أحيانا (2)","غالبا (3)","دائما (4)"];
const NUTRITION: any = { "التركيز": "أوميجا 3، بيض، مكسرات، مياه", "الاكتئاب": "فيتامين D، ماغنسيوم، خضار ورقي", "القلق": "تقليل كافيين، بابونج، ماغنسيوم", "النوم": "موز، حليب، تقليل سكر بالليل", "الغضب": "ماغنسيوم، مياه، تقليل سكر", "الإجهاد": "ماغنسيوم، خضار، نوم كافي" };
function scoreOf(sum:number){ return Math.round(((sum)/12)*100); }
function statusOf(s:number){ return s<40 ? {t:"ضمن النطاق المقبول - إرشادي", c:"#16a34a"} : s<70 ? {t:"يحتاج انتباه ومتابعة", c:"#eab308"} : {t:"مؤشر مرتفع - يحتاج تقييم متخصص", c:"#dc2626"}; }
function ageMonths(dob:string){ if(!dob) return ""; const d=new Date(dob); const n=new Date(); let m=(n.getFullYear()-d.getFullYear())*12+(n.getMonth()-d.getMonth()); if(n.getDate()<d.getDate()) m--; return m; }
export default function Home(){
  const [view,setView] = useState<"home"|"test"|"thanks"|"report"|"dash">("home");
  const [form,setForm] = useState({name:"",gender:"ذكر",dob:"",weight:"",height:"",sleep:"",sport:"نعم",smoking:"لا",caffeine:"لا يوجد",sugar:"متوسط",respondent:"الأم",respondentOther:"",school:"",examples:""});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [sensoryAns,setSensoryAns] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [selected,setSelected] = useState<any>(null);
  const months = ageMonths(form.dob);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const results = useMemo(()=>{
    if(selected) return selected.results || [];
    if(answers.length<135) return [];
    const out:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, score: scoreOf(sum)}); });
    return out;
  },[answers,selected]);
  const sensoryScore = selected ? selected.sensoryScore || 0 : sensoryAns.length===3 ? Math.round(((sensoryAns.reduce((a,b)=>a+b,0))/12*100)) : 0;
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const strengths = results.filter(r=>r.score<40);
  const suffering = results.filter(r=>r.score>=70);
  const autismPoints = ["التواصل","التعاطف","المرونة المعرفية","العلاقات","التكيف","الانفتاح"];
  const autismVals = results.filter(r=>autismPoints.includes(r.point)).map(r=>r.score);
  const autismAvg = selected ? selected.autismAvg || 0 : autismVals.length ? Math.round(((autismVals.reduce((a,b)=>a+b,0)+sensoryScore)/(autismVals.length+1))) : 0;
  const instinctPoints = ["الغضب","الثبات الانفعالي","الإدمان السلوكي","الإجهاد","النوم"];
  const instinctVals = results.filter(r=>instinctPoints.includes(r.point)).map(r=>r.score);
  const instinctAvg = selected ? selected.instinctAvg || 0 : instinctVals.length ? Math.round(instinctVals.reduce((a,b)=>a+b,0)/instinctVals.length) : 0;
  const displayForm:any = selected ? selected.form : form;
  const displayBmi = selected ? selected.bmi : bmi;
  const displayMonths = selected ? selected.months : months;
  const displayBmiText = !displayBmi ? "" : Number(displayBmi)<18.5 ? "نحافة" : Number(displayBmi)<25 ? "طبيعي" : Number(displayBmi)<30 ? "زيادة وزن" : "سمنة";
  const physio:string[]=[];
  if(results.find(r=>r.point==="التركيز")?.score>=70 && Number(displayForm.sleep)<6) physio.push("التركيز منخفض قد يرتبط بعامل فسيولوجي (قلة النوم) وليس عقلي فقط، تحسين النوم قد يحسن التركيز.");
  if(results.find(r=>r.point==="الاكتئاب")?.score>=70 && Number(displayBmi)>=30) physio.push("يوجد ارتباط محتمل بين الوزن والمزاج، تحسين الوزن والنوم قد يساعد المزاج - يحتاج متابعة طبية.");
  if(displayForm.caffeine==="عالي" && results.find(r=>r.point==="القلق")?.score>=70) physio.push("الكافيين العالي قد يزيد القلق، يُنصح بتقليله تدريجياً.");
  if(displayForm.sugar==="عالي" && results.find(r=>r.point==="النوم")?.score>=70) physio.push("الإقبال العالي على السكريات ليلاً قد يعطل النوم.");
  if(displayForm.smoking==="نعم") physio.push("التدخين السلبي / التدخين قد يؤثر على النوم والتركيز والقلق.");
  if(physio.length===0) physio.push("المؤشرات الفسيولوجية المسجلة متوازنة نسبياً حسب البيانات المقدمة.");
  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    const sensory = Math.round(((sensoryAns.reduce((a,b)=>a+b,0))/12*100));
    const tempResults:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); tempResults.push({...p, score: scoreOf(sum)}); });
    const aVals = tempResults.filter(r=>autismPoints.includes(r.point)).map(r=>r.score);
    const aAvg = Math.round(((aVals.reduce((a,b)=>a+b,0)+sensory)/(aVals.length+1)));
    const iVals = tempResults.filter(r=>instinctPoints.includes(r.point)).map(r=>r.score);
    const iAvg = Math.round(iVals.reduce((a,b)=>a+b,0)/iVals.length);
    saved.push({form:{...form, respondent: form.respondent==="أخرى" ? form.respondentOther : form.respondent}, months, bmi, date:new Date().toLocaleDateString("ar-EG"), results:tempResults, top3:[...tempResults].sort((a,b)=>b.score-a.score).slice(0,3), sensoryScore:sensory, autismAvg:aAvg, instinctAvg:iAvg});
    localStorage.setItem("tafkir", JSON.stringify(saved));
  }
  function validateForm(){
    if(!form.name.trim()) return "من فضلك اكتب اسم الطفل";
    if(!form.dob) return "من فضلك اختر تاريخ ميلاد الطفل";
    if(!form.weight.trim()) return "من فضلك اكتب وزن الطفل بالكيلو";
    if(!form.height.trim()) return "من فضلك اكتب طول الطفل بالسم";
    if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات نوم الطفل";
    if(form.respondent==="أخرى" && !form.respondentOther.trim()) return "من فضلك اكتب من قام بالإجابة";
    return "";
  }
  async function sendEmail(){
    setSending(true);
    const summary = `تقرير طفل - ${form.name}\nالاستبيان: ${QUESTIONNAIRE_NAME}\nمن قام بالإجابة: ${form.respondent}\nالجنس: ${form.gender} - العمر: ${months} شهر - BMI: ${bmi}\nأعلى 3: ${top3.map(r=>r.point+" "+r.score+"%").join(" - ")}\n\n${results.map(r=>r.point+": "+r.score+"%").join("\n")}`;
    try{
      const res = await fetch("/api/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:DOCTOR_EMAIL,name:form.name,summary,results,top3})});
      if(res.ok) setEmailSent(true);
      else { window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير طفل - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    }catch{ window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير طفل - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    setSending(false);
  }
  if(view==="dash"){
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:820,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2>لوحة التحكم - Dr Mohamed Fathy | تقارير الأطفال</h2><button onClick={()=>{setSelected(null); setView("home");}}>رجوع</button>
      {saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #ddd",padding:12,margin:10,borderRadius:10}}><b>{s.form.name}</b> - {s.form.gender} - {s.months} شهر - BMI {s.bmi} - {s.date}<br/>من قام بالإجابة: <b>{s.form.respondent}</b> - {QUESTIONNAIRE_NAME}<br/>أعلى مؤشر: {s.top3?.[0]?.point} {s.top3?.[0]?.score}%<br/><div style={{display:"flex",gap:8,marginTop:8}}><button onClick={()=>{setSelected(s); setView("report");}} style={{padding:10,background:"#0f766e",color:"#fff",border:"none",borderRadius:8,flex:1}}>📄 عرض التقرير كامل</button><button onClick={()=>{ const txt = `تقرير ${s.form.name}\n${s.results.map((r:any)=>r.point+": "+r.score+"%").join("\n")}`; window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير "+s.form.name)}&body=${encodeURIComponent(txt)}`; }} style={{padding:10,background:"#fff",border:"1px solid #0f766e",borderRadius:8,flex:1}}>📧 إرسال للدكتور</button></div></div>)}
      <p>عدد التقييمات: {saved.length}</p>
    </div>
  }
  if(view==="report"){
    return <div dir="rtl" style={{maxWidth:850,margin:"auto",padding:20,fontFamily:"sans-serif",background:"#fff"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:16,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>العلاج بالتفكير - منهج تغيير | تقرير طفل</h2><p style={{margin:0}}>Dr Mohamed Fathy</p></div>
      <div style={{background:"#f8fafc",border:"1px solid #e2e8f0",padding:14,borderRadius:10,marginTop:12}}>
        <h3 style={{margin:"0 0 8px"}}>بيانات القياس - أساس التفسير العلمي</h3>
        <p><b>اسم الطفل:</b> {displayForm.name} | <b>الجنس:</b> {displayForm.gender} | <b>تاريخ الميلاد:</b> {displayForm.dob} | <b>العمر:</b> {displayMonths} شهر ({displayMonths ? (Number(displayMonths)/12).toFixed(1) : ""} سنة)</p>
        <p><b>الطول:</b> {displayForm.height} سم | <b>الوزن:</b> {displayForm.weight} كجم | <b>BMI:</b> {displayBmi} ({displayBmiText}) | <b>النوم:</b> {displayForm.sleep} ساعات | <b>رياضة:</b> {displayForm.sport} | <b>تدخين (محيط الطفل):</b> {displayForm.smoking} | <b>كافيين:</b> {displayForm.caffeine} | <b>الإقبال على السكريات:</b> {displayForm.sugar}</p>
        <p><b>من قام بالإجابة:</b> {displayForm.respondent} {displayForm.respondentOther ? `(${displayForm.respondentOther})` : ""} | <b>المدرسة / الحضانة:</b> {displayForm.school || "غير مسجل"}</p>
        <p><b>اسم الاستبيان:</b> {QUESTIONNAIRE_NAME} | <b>عدد الأسئلة:</b> 135 سؤال / 45 نقطة / 3 محاور + 3 أسئلة حسية | <b>مقياس الإجابة:</b> موحد 0-4 (أبدا - دائما) لكل نقطة، 3 أسئلة لكل نقطة، الدرجة = (مجموع الدرجات / 12) × 100</p>
        <p style={{color:"#b45309"}}><b>تنبيه منهجي:</b> النسب المذكورة درجات إرشادية خام، وليست درجات معيارية، ما لم تُحدد الأداة وإجراءات التصحيح والتحقق منها. تفسيرها يعتمد على من قام بالإجابة وسياق السلوك.</p>
      </div>
      <button onClick={()=>window.print()} style={{background:"#0f766e",color:"#fff",padding:12,border:"none",borderRadius:8,marginTop:12}}>طباعة / حفظ PDF</button>
      <button onClick={()=>{setSelected(null); setView("dash");}} style={{marginRight:10,padding:12}}>لوحة التحكم</button>
      <h3>1. ملخص المعاناة الفعلية (حسب إجابة {displayForm.respondent})</h3>
      {suffering.length===0 ? <p>لا توجد مؤشرات مرتفعة فوق 70% حسب إجابة {displayForm.respondent}.</p> : suffering.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> {statusOf(r.score).t} - يظهر سلوك {r.point} بشكل يعطل يوم الطفل، مع تكرار لا يستطيع إيقافه بسهولة حسب ملاحظة {displayForm.respondent}.</p>)}
      <h3>2. تقرير المزايا ونقاط القوة</h3>
      {strengths.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> نقطة قوة نسبية تدعم التوازن وتخفف حدة المشكلات الأخرى.</p>)}
      <h3>3. أمثلة السلوك المسجلة</h3>
      <p>{displayForm.examples || "لم يتم تسجيل أمثلة محددة للسلوك في المنزل والمدرسة - يُنصح بتوثيق 2-3 أمثلة محددة لكل سلوك مرتفع."}</p>
      <h3>4. التأثير المتبادل</h3>
      <p>• إذا كان التعاطف عالي والمثابرة عالية مع ضعف تقدير الذات، فالطفل يجتهد كثيراً لكن يشعر أنه غير كافٍ فيزيد القلق.</p>
      <p>• إذا كان التعاطف عالي والحزم منخفض، فالطفل يتحمل مشاكل الآخرين وينسى نفسه فيزيد الإجهاد.</p>
      <p>• إذا كان التخطيط منخفض والقلق مرتفع، فغياب الخطة يزيد الشعور بالفوضى.</p>
      <p>• إذا كان النوم مضطرب والتركيز منخفض، فقلة النوم تضعف الذاكرة واتخاذ القرار.</p>
      <p>• إذا كانت الثقة منخفضة وجلد الذات مرتفع، فالنقد الداخلي المستمر يمنع الطفل من رؤية إنجازاته.</p>
      <h3>5. الجذر</h3>
      <p>أقل 3 نقاط في العقل والشخصية هي سبب تضخم المشكلات. عندما تضعف {[...results].filter(r=>r.axis!=="المشكلات الجوهرية").sort((a,b)=>a.score-b.score).slice(0,3).map(r=>r.point).join(" و ")}، تزداد المشكلات الجوهرية لأن الأساس المعرفي والشخصي لا يدعم الطفل في مواجهة الضغوط.</p>
      <h3>6. خطة الدعم 4 أسابيع - بالتوازي مع التقييم المتخصص</h3>
      <p><b>الأسبوع 1 - إيقاف النزيف:</b> مراقبة الأفكار والسلوك 10 دقائق يومياً + تنظيم النوم. المشكلة: {top3[0]?.point}</p>
      <p><b>الأسبوع 2 - بناء القوة:</b> مهارة الرفض الآمن + 3 إنجازات يومية صغيرة. المشكلة: {top3[1]?.point}</p>
      <p><b>الأسبوع 3 - مواجهة الجذر:</b> التعرض التدريجي المدعوم للمشكلة الأعلى. المشكلة: {top3[2]?.point}</p>
      <p><b>الأسبوع 4 - التثبيت والمراجعة:</b> مراجعة المؤشرات الثلاثة وقياس جديد، وتثبيت ما نجح.</p>
      <p><b>المؤشرات الأسبوعية الثلاثة للتوثيق فقط (ملاحظة فعلية لا انطباع):</b></p>
      <p>(1) إكمال نشاط قصير | (2) اتباع تعليمات من خطوتين | (3) الانتقال بين نشاطين مع دعم مناسب</p>
      <h3>7. الرسوم البيانية - 3 محاور (قياس موحد)</h3>
      {AXES.map(ax=><div key={ax.name}><h4>{ax.name}</h4>{results.filter(r=>r.axis===ax.name).map((r:any)=><div key={r.point} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><span style={{width:130}}>{r.point}</span><div style={{flex:1,background:"#eee",borderRadius:6,overflow:"hidden"}}><div style={{width:`${r.score}%`,background:statusOf(r.score).c,height:18}}></div></div><span>{r.score}% {statusOf(r.score).t}</span></div>)}</div>)}
      <h3>8. التحليل الفسيولوجي</h3>{physio.map((p,i)=><p key={i}>• {p}</p>)}
      <h3>9. التغذية المساعدة</h3>
      {top3.map((r:any)=><p key={r.point}>• <b>{r.point}:</b> {NUTRITION[r.point] || "خضار ورقي، مياه، ماغنسيوم، نوم كافي"}</p>)}
      <p style={{fontSize:13}}>إرشاد عام وليس وصفة طبية، استشر طبيب الأطفال.</p>
      <h3>10. مؤشر استدلالي لسمات طيف التوحد: {autismAvg}%</h3>
      <p>{autismAvg>=70 ? "يوجد مؤشر استدلالي لسمات طيف التوحد وفق مقاييس AQ / SRS العالمية كمؤشر أولي فقط، يُنصح بتقييم متخصص، هذا ليس تشخيصاً نهائياً." : "لا يوجد مؤشر استدلالي مرتفع لسمات طيف التوحد حسب البيانات المقدمة."}</p>
      <h3>11. مؤشر الميول الغرائزية: {instinctAvg}%</h3>
      <p>{instinctAvg>=70 ? "يوجد اندفاع غريزي مرتفع يحتاج إدارة وتنظيم - نوم، رياضة، ضبط اندفاع." : "مؤشر متوازن حسب البيانات المقدمة."}</p>
      <h3>12. أعلى 3 مؤشرات</h3>{top3.map((r:any)=><p key={r.point}>• {r.point} - {r.score}% - {statusOf(r.score).t}</p>)}
      <h3>13. خلاصة وتوصية المعالج</h3>
      <p><b>الأولوية ليست وضع تشخيص من هذه النسب، بل التحقق من مصدر القياس وفهم السلوك في سياقه الطبيعي.</b> يوصى بتنفيذ خطة الدعم الأربعة أسابيع بالتوازي مع التقييم المتخصص، وتوثيق ثلاثة مؤشرات فقط بصورة أسبوعية: (1) إكمال نشاط قصير، (2) اتباع تعليمات من خطوتين، (3) الانتقال بين نشاطين مع دعم مناسب. تُراجع الخطة بعد أربعة أسابيع بناءً على الملاحظة الفعلية لا على الانطباعات العامة.</p>
      <p><b>تنبيه مهني:</b> هذا التقرير إرشادي أولي مبني حصراً على البيانات المقدمة من {displayForm.respondent}، ولا يمثل تشخيصاً طبياً أو نفسياً، ولا يثبت وجود اضطراب طيف التوحد أو الوسواس أو الاكتئاب أو الصدمة أو أي اضطراب آخر. لا تُعد النسب المذكورة درجات معيارية ما لم تُحدد الأداة وإجراءات التصحيح والتحقق منها.</p>
      <p><b>معلومات لازمة لاستكمال التقرير بدقة:</b> جنس الطفل، الطول، الوزن، تاريخ الميلاد / العمر بالأشهر، اسم الاستبيان وإصداره، ومن قام بالإجابة عنه، وأمثلة محددة للسلوكيات في المنزل والمدرسة - تم توثيقها أعلاه حسب البيانات المدخلة.</p>
      <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="اكتب توصية المعالج هنا..." style={{width:"100%",height:100,padding:10,borderRadius:8}} />
      <p style={{textAlign:"center",color:"#0f766e",marginTop:20}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
    </div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:20,borderRadius:12,marginTop:10}}><h2 style={{margin:0}}>🎉 شكراً لك يا {form.name}!</h2><p style={{margin:0}}>تم إكمال 45 نقطة - 135 سؤال - إجابة من: {form.respondent}</p></div>
      <div style={{background:"#f0fdfa",border:"1px solid #0f766e",padding:20,borderRadius:12,marginTop:20}}>
        <h3>تم استلام إجاباتك بنجاح</h3>
        <p>هذا التقييم إرشادي أولي، وليس تشخيصاً. سيتم مراجعة النتائج من قبل الدكتور محمد فتحي، وسيتواصل معكم لمناقشة خطة الدعم.</p>
        {!emailSent ? <button onClick={sendEmail} disabled={sending} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:16}}>{sending ? "جاري الإرسال..." : "📧 إرسال تقرير الطفل للدكتور"}</button> : <p style={{color:"#16a34a",fontWeight:"bold"}}>✅ تم إرسال التقرير إلى الدكتور</p>}
        <button onClick={()=>{setSelected(null); setView("home"); setStep(0); setAnswers([]); setSensoryAns([]);}} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10,width:"100%",marginTop:10}}>العودة للرئيسية</button>
      </div>
    </div>
  }
  if(view==="test"){
    const isSensory = step>=45;
    const point = !isSensory ? ALL_POINTS[step] : null;
    const qIndex = answers.length % 3;
    const currentQ = isSensory ? SENSORY[sensoryAns.length] : point!.qs[qIndex];
    const totalLabel = isSensory ? `الأسئلة الحسية ${sensoryAns.length+1} من 3 - المجيب: ${form.respondent}` : `النقطة ${step+1} من 45 - ${point!.axis} - ${point!.point} - المجيب: ${form.respondent}`;
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <p style={{marginTop:16}}>{totalLabel}</p>
      <p style={{fontSize:13,color:"#666"}}>الطفل: {form.name} - {form.gender} - {months} شهر - {QUESTIONNAIRE_NAME}</p>
      <div style={{background:"#eee",height:10,borderRadius:5}}><div style={{width:`${((step)/45)*100}%`,background:"#0f766e",height:10,borderRadius:5}}></div></div>
      <div style={{background:"#fff",border:"1px solid #eee",padding:20,borderRadius:12,marginTop:20,boxShadow:"0 2px 10px #eee"}}>
        <h3>{currentQ}</h3>
        <p style={{fontSize:13,color:"#666"}}>أجب حسب ملاحظتك للطفل في آخر شهر، في البيت والمدرسة.</p>
        {LABELS.map((l,i)=><button key={l} onClick={()=>{
          if(isSensory){ const na=[...sensoryAns,i]; setSensoryAns(na); if(na.length===3){ save(); setView("thanks"); } }
          else { const na=[...answers,i]; setAnswers(na); if(na.length%3===0) setStep(step+1); }
        }} style={{display:"block",width:"100%",padding:12,marginBottom:8,borderRadius:8,border:"1px solid #ddd",background:"#fff",cursor:"pointer"}}>{l}</button>)}
      </div>
    </div>
  }
  return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
    <img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
    <div style={{background:"#0f766e",color:"#fff",padding:12,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>تقييم الأطفال - العلاج بالتفكير - منهج تغيير</p></div>
    <h1 style={{textAlign:"center",margin:"12px 0 4px"}}>تقييم الطفل - العلاج بالتفكير</h1>
    <p style={{textAlign:"center",marginTop:0}}>135 سؤال / 45 نقطة / 3 محاور - قياس موحد - {QUESTIONNAIRE_NAME}</p>
    <div style={{background:"#fffbeb",border:"1px solid #f59e0b",padding:12,borderRadius:10,marginBottom:12}}><b>تنبيه:</b> هذا التقييم مخصص للأطفال فقط، ويُملأ من قبل شخص بالغ يلاحظ الطفل. النتائج إرشادية وليست تشخيصاً.</div>
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <input placeholder="اسم الطفل *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <label>جنس الطفل *</label>
      <select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})} style={{padding:12}}><option>ذكر</option><option>أنثى</option></select>
      <label>تاريخ ميلاد الطفل *</label>
      <input type="date" value={form.dob} onChange={e=>setForm({...form,dob:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      {months!=="" && <p>العمر: {months} شهر ({(Number(months)/12).toFixed(1)} سنة)</p>}
      <input placeholder="الوزن بالكيلو *" value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <input placeholder="الطول بالسم *" value={form.height} onChange={e=>setForm({...form,height:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      {bmi && <p>BMI: {bmi} - {bmiText}</p>}
      <input placeholder="عدد ساعات نوم الطفل *" value={form.sleep} onChange={e=>setForm({...form,sleep:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <label>من قام بالإجابة؟ * - مهم جداً للتفسير العلمي</label>
      <select value={form.respondent} onChange={e=>setForm({...form,respondent:e.target.value})} style={{padding:12}}><option>الأم</option><option>الأب</option><option>المعلم / المعلمة</option><option>الأخصائي</option><option>أخرى</option></select>
      {form.respondent==="أخرى" && <input placeholder="اكتب من قام بالإجابة *" value={form.respondentOther} onChange={e=>setForm({...form,respondentOther:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />}
      <input placeholder="المدرسة / الحضانة" value={form.school} onChange={e=>setForm({...form,school:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <label>يمارس رياضة؟</label>
      <select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} style={{padding:12}}><option>نعم</option><option>لا</option></select>
      <label>هل يوجد تدخين في محيط الطفل؟</label>
      <select value={form.smoking} onChange={e=>setForm({...form,smoking:e.target.value})} style={{padding:12}}><option>لا</option><option>نعم</option></select>
      <label>الكافيين (مشروبات غازية / شوكولاتة)</label>
      <select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={{padding:12}}><option>لا يوجد</option><option>منخفض</option><option>متوسط</option><option>عالي</option></select>
      <label>الإقبال على السكريات</label>
      <select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={{padding:12}}><option>عالي</option><option>متوسط</option><option>منخفض</option></select>
      <label>أمثلة محددة للسلوك في المنزل والمدرسة (اكتب 2-3 أمثلة)</label>
      <textarea value={form.examples} onChange={e=>setForm({...form,examples:e.target.value})} placeholder="مثال: في البيت يرفض الانتقال من اللعب للمذاكرة، في المدرسة لا يتبع تعليمات من خطوتين..." style={{padding:12,borderRadius:8,border:"1px solid #ccc",height:80}} />
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setSelected(null); setStep(0); setAnswers([]); setSensoryAns([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10}}>ابدأ تقييم الطفل</button>
      <button onClick={()=>setView("dash")} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10}}>لوحة التحكم (للدكتور فقط)</button>
    </div>
    <p style={{textAlign:"center",marginTop:20,color:"#666"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
  </div>
}
