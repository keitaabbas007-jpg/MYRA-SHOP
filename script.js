/* ===== CONFIGURATION : collez ici VOS valeurs Supabase (Settings > API) ===== */
const CFG={URL:"VOTRE_SUPABASE_URL",KEY:"VOTRE_CLE_ANON_PUBLIQUE",WA:"22390083124"};
/* La clé "anon" est publique par conception : la sécurité vient des règles RLS (schema.sql). Ne mettez JAMAIS la clé service_role ici. */
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const F=n=>Number(n).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g," ")+" FCFA";
const live=!CFG.URL.startsWith("VOTRE"),sb=live?supabase.createClient(CFG.URL,CFG.KEY):null;
const DEMO=[["Pagne wax premium","Tissus","🧵",15000,"6 yards, motifs exclusifs."],["Bazin riche brodé","Tissus","✨",35000,"Broderie main, qualité supérieure."],["Ensemble de fête","Mode","👗",45000,"Sur mesure, livraison rapide."],["Sac à main élégant","Accessoires","👜",20000,"Plusieurs coloris."],["Parure de bijoux","Accessoires","💍",12000,"Collier, boucles, bracelet."],["Conseil style","Services","💄",10000,"Rendez-vous personnalisé.","service"]].map((d,i)=>({id:"d"+i,name:d[0],cat:d[1],emoji:d[2],price:d[3],description:d[4],kind:d[5]||"produit"}));
let P=[],real=false,cat="Tous",mode="Commande",last=0,AP=[],AR=[],tab="req",fails=0;
const list=()=>real?P:DEMO,img=p=>p.image_url?`<img loading="lazy" alt="${esc(p.name)}" src="${esc(p.image_url)}">`:esc(p.emoji||"🛍️");
function render(){const L=list(),cs=["Tous",...new Set(L.map(x=>x.cat).filter(Boolean))];
$("demo").textContent=real?"":"Articles d’exemple : Mariam ajoutera bientôt ses propres produits.";
$("cats").innerHTML=cs.map(c=>`<button class="${c==cat?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
$("grid").innerHTML=L.filter(p=>cat=="Tous"||p.cat==cat).map((p,k)=>`<article class="card" style="animation-delay:${k*70}ms"><div class="ph">${img(p)}</div><div class="bd"><small>${esc(p.cat)}</small><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="pr"><b>${F(p.price)}</b><a class="btn s" href="#demande" data-i="${esc(p.id)}">${p.kind=="service"?"Réserver":"Commander"}</a></div></div></article>`).join("")||"<p>Aucun article.</p>";opts()}
function opts(){const v=$("prod").value;$("prod").innerHTML=list().filter(x=>mode=="Commande"||x.kind=="service").map(x=>`<option value="${esc(x.id)}">${esc(x.name)} — ${F(x.price)}</option>`).join("");if(v)$("prod").value=v;$("dl").classList.toggle("hide",mode=="Commande");$("ql").classList.toggle("hide",mode!="Commande")}
function setMode(m){mode=m;document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.m==m));opts()}
async function load(){if(live){const{data}=await sb.from("products").select("*").eq("active",true).order("created_at");P=data||[];real=P.length>0}render()}
/* ---- clics (délégation) ---- */
document.addEventListener("click",e=>{const c=e.target.closest("[data-c]");if(c){cat=c.dataset.c;render()}
const t=e.target.closest(".tabs button");if(t)setMode(t.dataset.m);
const b=e.target.closest("[data-i]");if(b){const x=list().find(p=>p.id==b.dataset.i);if(x){setMode(x.kind=="service"?"Réservation":"Commande");$("prod").value=x.id}}
const bt=e.target.closest(".btn");if(bt){const r=document.createElement("span"),z=bt.getBoundingClientRect(),d=Math.max(z.width,z.height);r.className="rp";r.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-z.left-d/2}px;top:${e.clientY-z.top-d/2}px`;bt.appendChild(r);setTimeout(()=>r.remove(),600)}});
/* ---- formulaire public ---- */
$("f").addEventListener("submit",async e=>{e.preventDefault();const g=i=>$(i).value.trim(),er=$("err");
if(g("hp"))return;if(Date.now()-last<20000)return er.textContent="Veuillez patienter quelques secondes.";
if(g("pn").length<2||g("nm").length<2)return er.textContent="Entrez votre prénom et votre nom.";
if(!/^\+?[0-9 ]{8,16}$/.test(g("tel")))return er.textContent="Numéro de téléphone invalide.";
if(mode=="Réservation"&&!g("dt"))return er.textContent="Choisissez une date souhaitée.";
const x=list().find(p=>p.id==g("prod"));if(!x)return er.textContent="Choisissez un article.";er.textContent="";last=Date.now();
const q=mode=="Commande"?Math.min(100,Math.max(1,parseInt(g("qt"))||1)):1,no=(mode=="Commande"?"CMD-":"RES-")+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
const m=`Bonjour Mariam Kouma, nouvelle ${mode.toLowerCase()} n° ${no} :\n• Article : ${x.name} ×${q} (${F(x.price*q)})\n• Nom : ${g("pn")} ${g("nm")}\n• Téléphone : ${g("tel")}${mode=="Réservation"?"\n• Date : "+g("dt"):""}${g("nt")?"\n• Infos : "+g("nt"):""}`,url=`https://wa.me/${CFG.WA}?text=${encodeURIComponent(m)}`;
window.open(url,"_blank");let saved=false;
if(live&&real){const{error}=await sb.from("requests").insert({number:no,mode,product_id:x.id,qty:q,first_name:g("pn"),last_name:g("nm"),phone:g("tel"),desired_date:mode=="Réservation"?g("dt"):null,notes:g("nt")||null});saved=!error}
$("f").classList.add("hide");const d=$("done");d.classList.remove("hide");d.innerHTML=`<div style="font-size:2.6rem">✅</div><h3>Demande reçue</h3><div class="no">${esc(no)}</div><p style="color:var(--mut)">${saved?"Enregistrée. Statut : en attente de confirmation.":"Envoyée par WhatsApp."} Mariam vous répondra bientôt.</p><a class="btn g" href="${esc(url)}" target="_blank" rel="noopener">💬 Ouvrir WhatsApp</a>`});
/* ---- ESPACE PRIVÉ (Supabase Auth + RLS) ---- */
const isAdm=async()=>{const{data:{user}}=await sb.auth.getUser();if(!user)return false;const{data}=await sb.from("admins").select("user_id").maybeSingle();return !!data};
async function openAdm(){$("adm").classList.add("open");if(!live){$("tb").classList.add("hide");$("atab").innerHTML="<p>Base non connectée : suivez LISEZMOI.txt.</p>";return}(await isAdm())?panel():loginView()}
function loginView(){$("tb").classList.add("hide");$("atab").innerHTML=`<form class="box" id="lg"><h3>Connexion sécurisée</h3><input id="em" type="email" placeholder="E-mail" autocomplete="username" required><input id="pw" type="password" placeholder="Mot de passe" autocomplete="current-password" required><p class="err" id="le"></p><button class="btn">Se connecter</button></form>`;
$("lg").onsubmit=async e=>{e.preventDefault();if(fails>=5)return $("le").textContent="Trop d’essais. Patientez quelques minutes.";const{error}=await sb.auth.signInWithPassword({email:$("em").value.trim(),password:$("pw").value});
if(error||!(await isAdm())){fails++;await sb.auth.signOut();return $("le").textContent="Accès refusé."}fails=0;panel()}}
async function panel(){$("tb").classList.remove("hide");const[p,r]=await Promise.all([sb.from("products").select("*").order("created_at"),sb.from("requests").select("*").order("created_at",{ascending:false})]);AP=p.data||[];AR=r.data||[];adm()}
const bd=s=>`<span class="bdg ${esc(s)}">${esc(s)}</span>`;
function adm(){document.querySelectorAll("#tb button").forEach(b=>b.classList.toggle("o",b.dataset.t!=tab));let h="";
if(tab=="req")h=AR.map(r=>{const c=r.mode=="Commande";return`<div class="pn"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(r.number)} · ${esc(r.product_name)} ×${esc(r.qty)}</b>${bd(r.status)}</div><div style="color:var(--mut);font-size:.9rem">${esc(r.first_name)} ${esc(r.last_name)} · ${esc(r.phone)}${r.desired_date?" · "+esc(r.desired_date):""} · ${F(r.total||0)}${r.notes?"<br>“"+esc(r.notes)+"”":""}</div><div class="row" style="justify-content:flex-start"><button class="btn s" data-s="${esc(r.id)}|${c?"confirmee":"acceptee"}">Accepter</button><button class="btn s r" data-s="${esc(r.id)}|${c?"annulee":"refusee"}">Refuser</button><a class="btn s g" target="_blank" rel="noopener" href="https://wa.me/${esc(String(r.phone).replace(/\D/g,""))}">Répondre</a></div></div>`}).join("")||"<p>Aucune demande.</p>";
if(tab=="prd")h=`<button class="btn s" data-e="new">＋ Nouveau produit</button><div id="pf"></div>`+AP.map(p=>`<div class="pn"><div style="display:flex;gap:12px;align-items:center"><div class="ph" style="width:64px;height:64px;aspect-ratio:1;border-radius:14px;font-size:1.6rem">${img(p)}</div><div style="flex:1"><b>${esc(p.name)}</b><br><span style="color:var(--mut)">${F(p.price)}${p.active?"":" · masqué"}</span></div><button class="btn s o" data-e="${esc(p.id)}">Modifier</button></div></div>`).join("");
if(tab=="sta"){const ok=AR.filter(r=>r.mode=="Commande"&&r.status=="confirmee");h=`<div class="st"><div>Revenus confirmés<b>${F(ok.reduce((s,r)=>s+(r.total||0),0))}</b></div><div>Demandes<b>${AR.length}</b></div><div>En attente<b>${AR.filter(r=>r.status=="en_attente").length}</b></div><div>Produits<b>${AP.length}</b></div></div>`}
$("atab").innerHTML=h}
function pform(id){const p=AP.find(x=>x.id==id)||{active:true,kind:"produit"},f=$("pf");
f.innerHTML=`<div class="pn"><input id="a1" placeholder="Nom" value="${esc(p.name)}" maxlength="100"><input id="a2" type="number" min="0" placeholder="Prix FCFA" value="${esc(p.price)}"><input id="a3" placeholder="Catégorie" value="${esc(p.cat)}" maxlength="30"><textarea id="a4" placeholder="Description" maxlength="300">${esc(p.description)}</textarea><select id="a5"><option value="produit">Produit</option><option value="service"${p.kind=="service"?" selected":""}>Service / réservation</option></select><label>Photo<input id="a6" type="file" accept="image/jpeg,image/png,image/webp"></label><label style="display:flex;gap:8px;align-items:center"><input id="a7" type="checkbox" style="width:auto"${p.active?" checked":""}> Visible sur le site</label><div class="row" style="justify-content:flex-start"><button class="btn s" id="sv">Enregistrer</button>${p.id?'<button class="btn s r" id="dl2">Supprimer</button>':""}</div><p class="err" id="ae"></p></div>`;
$("sv").onclick=async()=>{const n=$("a1").value.trim(),pr=Math.round(Number($("a2").value)),fl=$("a6").files[0],o={name:n,price:pr,cat:$("a3").value.trim()||"Divers",description:$("a4").value.trim(),kind:$("a5").value,active:$("a7").checked};
if(n.length<2||!(pr>=0))return $("ae").textContent="Nom ou prix invalide.";
if(fl){if(!/^image\/(jpeg|png|webp)$/.test(fl.type)||fl.size>5e6)return $("ae").textContent="Photo : jpg/png/webp, 5 Mo max.";const path=crypto.randomUUID()+"."+fl.type.split("/")[1],u=await sb.storage.from("products").upload(path,fl,{contentType:fl.type});if(u.error)return $("ae").textContent="Échec de l’envoi de la photo.";o.image_url=sb.storage.from("products").getPublicUrl(path).data.publicUrl}
const{error}=p.id?await sb.from("products").update(o).eq("id",p.id):await sb.from("products").insert(o);if(error)return $("ae").textContent="Erreur : "+error.message;await panel();load()};
if($("dl2"))$("dl2").onclick=async function(){if(!this.dataset.c){this.dataset.c=1;this.textContent="Confirmer ?";return}await sb.from("products").delete().eq("id",p.id);await panel();load()}}
$("adm").addEventListener("click",async e=>{const t=e.target.closest("[data-t]");if(t){if(t.dataset.t=="out"){await sb.auth.signOut();tab="req";return loginView()}tab=t.dataset.t;adm()}
const s=e.target.closest("[data-s]");if(s){const z=s.dataset.s.split("|");await sb.from("requests").update({status:z[1]}).eq("id",z[0]);await panel()}
const d=e.target.closest("[data-e]");if(d)pform(d.dataset.e=="new"?"":d.dataset.e)});
$("adbtn").onclick=openAdm;$("adx").onclick=()=>$("adm").classList.remove("open");
/* ---- effets visuels ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")),{threshold:.1});document.querySelectorAll(".rv").forEach(n=>io.observe(n));
addEventListener("scroll",()=>{const y=scrollY;document.querySelector("header").classList.toggle("sc",y>20);document.querySelectorAll(".blob").forEach((b,i)=>b.style.transform=`translateY(${y*(i?-.12:.15)}px)`)},{passive:true});
render();load();
