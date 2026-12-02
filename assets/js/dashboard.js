(function(){
  "use strict";
  const ENDPOINT="https://script.google.com/macros/s/AKfycbxkv9MRuaK4nKhGDHQ2_Pr_dlpqTQWGJstpoQxUECu0-kpmeMpJB55jhwmeFfwHxA/exec";
  const frame=document.getElementById("jalinDashboardFrame");
  const statusEl=document.getElementById("dashboardStatus");
  function status(message,type){ if(!statusEl)return; statusEl.textContent=message||""; statusEl.className="dashboard-status"+(type?" "+type:""); }
  function request(payload){
    return new Promise((resolve,reject)=>{
      if(!frame) return reject(new Error("Komponen koneksi tidak tersedia."));
      const requestId=(window.crypto && crypto.randomUUID) ? crypto.randomUUID() :
        ("jalin-" + Date.now() + "-" + Math.random().toString(16).slice(2));
      const onMessage=(event)=>{
        if(!event.data || event.data.type!=="JALIN_ORDER_RESULT" || event.data.request_id!==requestId) return;
        window.removeEventListener("message",onMessage);
        clearTimeout(timer);
        if(event.data.success) resolve(event.data);
        else reject(new Error(event.data.message||"Permintaan gagal."));
      };
      const timer=window.setTimeout(()=>{window.removeEventListener("message",onMessage);reject(new Error("Server belum memberi jawaban. Periksa koneksi lalu coba lagi."));},30000);
      window.addEventListener("message",onMessage);
      const form=document.createElement("form");
      form.method="POST"; form.action=ENDPOINT; form.target="jalinDashboardFrame"; form.style.display="none";
      const input=document.createElement("input"); input.type="hidden"; input.name="payload"; input.value=JSON.stringify(Object.assign({},payload,{request_id:requestId}));
      form.appendChild(input); document.body.appendChild(form); form.submit(); form.remove();
    });
  }
  const admin=document.getElementById("adminApp");
  if(admin){
    const login=document.getElementById("adminLogin");
    const panel=document.getElementById("adminPanel");
    const passwordInput=document.getElementById("adminPassword");
    const list=document.getElementById("orderList");
    let password="";
    async function loadOrders(){
      status("Memuat pesanan…");
      try{
        const result=await request({action:"admin_list",password});
        renderOrders(result.orders||[]);
        status((result.orders||[]).length+" pesanan berhasil dimuat.","success");
      }catch(e){status(e.message,"error");}
    }
    function renderOrders(orders){
      list.innerHTML="";
      if(!orders.length){list.innerHTML='<div class="empty-state">Belum ada pesanan masuk.</div>';return;}
      orders.forEach(order=>{
        const card=document.createElement("article");card.className="order-card";
        const title=document.createElement("div");title.className="order-card-title";
        const h=document.createElement("h3");h.textContent=order.groom_name||"Mempelai"; 
        const sub=document.createElement("p");sub.textContent=(order.bride_name||"")+" · "+order.order_id;
        title.append(h,sub);card.append(title);
        const meta=document.createElement("div");meta.className="order-meta";
        [["Pemesan",order.customer_name],["WhatsApp",order.whatsapp],["Tema",order.theme_id],["Dibuat",order.submitted_at]].forEach(([k,v])=>{
          const item=document.createElement("div");const label=document.createElement("small");label.textContent=k;const value=document.createElement("strong");value.textContent=v||"—";item.append(label,value);meta.append(item);
        });card.append(meta);
        const controls=document.createElement("div");controls.className="order-controls";
        const statusLabel=document.createElement("label");statusLabel.textContent="Status pesanan";
        const statusSelect=document.createElement("select");
        [["submitted","Pesanan baru"],["confirmed","Dikonfirmasi"],["in_progress","Dalam pengerjaan"],["revision","Menunggu revisi"],["completed","Selesai"],["cancelled","Dibatalkan"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;statusSelect.append(o);});
        statusSelect.value=order.status||"submitted";statusLabel.append(statusSelect);
        const payLabel=document.createElement("label");payLabel.textContent="Status pembayaran";
        const paySelect=document.createElement("select");
        [["unpaid","Belum dibayar"],["dp_paid","DP diterima"],["paid","Lunas"],["refunded","Dikembalikan"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;paySelect.append(o);});
        paySelect.value=order.payment_status||"unpaid";payLabel.append(paySelect);
        const amountLabel=document.createElement("label");amountLabel.textContent="Nominal pembayaran (Rp)";
        const amount=document.createElement("input");amount.type="number";amount.min="0";amount.step="1000";amount.value=order.payment_amount||0;amountLabel.append(amount);
        const noteLabel=document.createElement("label");noteLabel.textContent="Catatan admin";
        const note=document.createElement("textarea");note.rows=2;note.maxLength=1000;note.value=order.admin_note||"";noteLabel.append(note);
        const save=document.createElement("button");save.type="button";save.className="dashboard-button";save.textContent="Simpan perubahan";
        save.addEventListener("click",async()=>{
          save.disabled=true;save.textContent="Menyimpan…";
          try{await request({action:"admin_update",password,order_id:order.order_id,status:statusSelect.value,payment_status:paySelect.value,payment_amount:amount.value,admin_note:note.value});status("Pesanan "+order.order_id+" berhasil diperbarui.","success");}
          catch(e){status(e.message,"error");}
          finally{save.disabled=false;save.textContent="Simpan perubahan";}
        });
        controls.append(statusLabel,payLabel,amountLabel,noteLabel,save);card.append(controls);list.append(card);
      });
    }
    login.addEventListener("submit",async e=>{
      e.preventDefault();password=passwordInput.value;
      const button=login.querySelector("button");button.disabled=true;button.textContent="Memeriksa…";
      try{await request({action:"admin_login",password});login.hidden=true;panel.hidden=false;await loadOrders();}
      catch(err){status(err.message,"error");password="";}
      finally{button.disabled=false;button.textContent="Masuk ke Dashboard";}
    });
    document.getElementById("refreshOrders").addEventListener("click",loadOrders);
    document.getElementById("adminLogout").addEventListener("click",()=>{password="";passwordInput.value="";panel.hidden=true;login.hidden=false;status("Kamu telah keluar dari dashboard.");});
  }
  const customer=document.getElementById("customerApp");
  if(customer){
    const params=new URLSearchParams(window.location.search);
    const token=params.get("access")||"";
    const content=document.getElementById("customerOrder");
    if(!token){status("Tautan akses tidak lengkap. Gunakan tautan dashboard dari pesan konfirmasi pesanan.");return;}
    request({action:"customer_get",access_token:token}).then(result=>{
      const o=result.order||{};
      content.hidden=false;
      document.getElementById("customerOrderId").textContent=o.order_id||"—";
      document.getElementById("customerNames").textContent=[o.groom_name,o.bride_name].filter(Boolean).join(" & ")||o.customer_name||"Pesanan undangan";
      const statusMap={submitted:"Pesanan diterima",confirmed:"Pesanan dikonfirmasi",in_progress:"Undangan sedang dikerjakan",revision:"Menunggu revisi",completed:"Undangan selesai",cancelled:"Pesanan dibatalkan"};
      const payMap={unpaid:"Belum dibayar",dp_paid:"DP diterima",paid:"Lunas",refunded:"Pembayaran dikembalikan"};
      document.getElementById("customerStatus").textContent=statusMap[o.status]||o.status||"—";
      document.getElementById("customerPayment").textContent=payMap[o.payment_status]||o.payment_status||"—";
      document.getElementById("customerTheme").textContent=o.theme_id||"—";
      const events=document.getElementById("customerEvents");events.innerHTML="";
      (o.events||[]).forEach(ev=>{const p=document.createElement("p");p.textContent=[ev.type,ev.date,ev.start,ev.venue].filter(Boolean).join(" · ");events.append(p);});
      status("Data pesanan berhasil dimuat.","success");
    }).catch(e=>status(e.message,"error"));
  }
})();