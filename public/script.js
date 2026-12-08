/* page loader: fade out once window is loaded */
(function(){
  var loader=document.getElementById("page-loader");
  if(!loader)return;
  function hide(){loader.classList.add("is-hidden");loader.addEventListener("transitionend",function(){loader.remove();},{once:true});}
  if(document.readyState==="complete"){hide();}
  else{window.addEventListener("load",function(){setTimeout(hide,200);});}
})();

(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MANTAPA_WHATSAPP = "919000000000";

  /* header: transparent over the hero, solid after it */
  var header = document.querySelector(".top");
  var hero = document.querySelector(".hero");
  function updateHeader() {
    var limit = hero ? hero.offsetHeight * 0.12 : 60;
    header.classList.toggle("is-solid", window.scrollY > limit);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* mobile drawer */
  var menuBtn = document.querySelector(".menu-btn");
  var drawer = document.getElementById("drawer");
  function setDrawer(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
    header.classList.toggle("is-solid", open || window.scrollY > 60);
  }
  menuBtn.addEventListener("click", function () {
    setDrawer(menuBtn.getAttribute("aria-expanded") !== "true");
  });
  drawer.addEventListener("click", function (e) {
    if (e.target.closest("a")) setDrawer(false);
  });

  /* active nav link */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  if ("IntersectionObserver" in window) {
    var secObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-on", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["hall", "occasions", "gallery", "visit"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) secObserver.observe(el);
    });
  }

  /* reveal on scroll, with a fallback so nothing stays hidden */
  var revealEls = document.querySelectorAll(".reveal");
  function showAll() { revealEls.forEach(function (el) { el.classList.add("is-in"); }); }
  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
    window.setTimeout(showAll, 3500);
  }

  /* gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll(".gal__item"));
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector("figcaption");
  var current = 0, lastFocus = null;
  function showPhoto(i) {
    current = (i + items.length) % items.length;
    var item = items[current];
    lbImg.src = item.dataset.full;
    lbImg.alt = item.querySelector("img").alt;
    lbCap.textContent = item.dataset.cap + "  (" + (current + 1) + " of " + items.length + ")";
  }
  function openLightbox(i) {
    lastFocus = document.activeElement;
    showPhoto(i);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb__close").focus();
  }
  function closeLightbox() {
    lb.classList.remove("is-open");
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (item, i) {
    item.addEventListener("click", function () { openLightbox(i); });
  });
  lb.querySelector(".lb__close").addEventListener("click", closeLightbox);
  lb.querySelector(".lb__nav--prev").addEventListener("click", function () { showPhoto(current - 1); });
  lb.querySelector(".lb__nav--next").addEventListener("click", function () { showPhoto(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showPhoto(current - 1);
    else if (e.key === "ArrowRight") showPhoto(current + 1);
    else if (e.key === "Tab") {
      var f = lb.querySelectorAll("button");
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  lbImg.addEventListener("error", function () { lbCap.textContent = "This photo could not be loaded. Please try again."; });

  /* map / 360 street view load only when asked, so Google is not contacted on page load */
  var map = document.getElementById("map");
  var MAP_SRC = {
    map: "https://www.google.com/maps?q=Sri+Venkateshwara+Kalyana+Mantapa,+80+Feet+Rd,+Mohan+Kumar+Nagar,+Yeswanthpur,+Bengaluru&ll=13.0309414,77.551353&z=16&output=embed"
  };
  var mapButtons = map.querySelectorAll(".map__load");
  function loadMapView(view, btn) {
    var old = map.querySelector("iframe");
    if (old) old.remove();
    mapButtons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
    var label = btn.textContent;
    btn.textContent = "Loading...";
    var frame = document.createElement("iframe");
    frame.title = view === "street" ? "360 degree street view outside Sri Venkateshwara Kalyana Mantapa" : "Map showing Sri Venkateshwara Kalyana Mantapa";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.src = MAP_SRC[view];
    var failTimer = window.setTimeout(function () {
      btn.textContent = "Could not load. Try again";
      frame.remove();
      map.classList.remove("is-loaded");
    }, 15000);
    frame.addEventListener("load", function () {
      window.clearTimeout(failTimer);
      btn.textContent = label;
      map.classList.add("is-loaded");
    });
    map.appendChild(frame);
  }
  mapButtons.forEach(function (btn) {
    btn.addEventListener("click", function () { loadMapView(btn.dataset.view, btn); });
  });

  /* enquiry form */
  var form = document.getElementById("enquiry-form");
  var statusEl = document.getElementById("form-status");
  var dateInput = document.getElementById("f-date");
  var today = new Date();
  var isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = isoToday;

  function normalisePhone(raw) {
    var digits = raw.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
    if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    return digits;
  }
  function validatePhone(raw) { return /^[6-9]\d{9}$/.test(normalisePhone(raw)); }
  function setFieldError(id, message) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + "-err");
    input.closest(".field").classList.toggle("has-err", !!message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) input.setAttribute("aria-describedby", id + "-err"); else input.removeAttribute("aria-describedby");
    err.textContent = message || "";
  }
  function validateEnquiry() {
    var name = form.name.value.trim();
    var ok = true, firstBad = null;
    var checks = [
      ["f-name", name.length < 2 ? "Please enter your name." : ""],
      ["f-phone", !validatePhone(form.phone.value) ? "Please enter a 10 digit Indian mobile number." : ""],
      ["f-date", !form.date.value ? "Please pick a date." : form.date.value < isoToday ? "Please pick a date from today onwards." : ""]
    ];
    checks.forEach(function (c) {
      setFieldError(c[0], c[1]);
      if (c[1]) { ok = false; if (!firstBad) firstBad = c[0]; }
    });
    if (firstBad) document.getElementById(firstBad).focus();
    return ok;
  }
  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  }
  function buildEnquiryMessage() {
    var lines = [
      "Namaskara, I would like to check availability at Sri Venkateshwara Kalyana Mantapa.",
      "",
      "Name: " + form.name.value.trim(),
      "Mobile: " + normalisePhone(form.phone.value),
      "Date: " + formatDate(form.date.value),
      "Occasion: " + form.event.value,
      "Guests: " + form.guests.value
    ];
    var note = form.note.value.trim();
    if (note) lines.push("Note: " + note);
    return lines.join("\n");
  }
  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "form__status" + (kind ? " is-" + kind : "");
  }
  function submitEnquiry(e) {
    e.preventDefault();
    setStatus("");
    if (!validateEnquiry()) { setStatus("Please fix the highlighted fields.", "err"); return; }
    form.classList.add("is-busy");
    var url = "https://wa.me/" + MANTAPA_WHATSAPP + "?text=" + encodeURIComponent(buildEnquiryMessage());
    var win = null;
    try { win = window.open(url, "_blank"); } catch (err) { win = null; }
    if (win) { try { win.opener = null; } catch (err) { /* cross-origin, ignore */ } }
    window.setTimeout(function () {
      form.classList.remove("is-busy");
      if (!win) {
        // Pop-up was blocked, so open WhatsApp in this tab instead.
        window.location.href = url;
      }
      setStatus("WhatsApp is opening with your message. Press send there to reach the mantapa. You can also call 090000 00000.", "ok");
    }, 600);
  }
  form.addEventListener("submit", submitEnquiry);
  ["f-name", "f-phone", "f-date"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      if (this.closest(".field").classList.contains("has-err")) setFieldError(id, "");
    });
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
(function(){var hs=document.querySelectorAll(".sec-head");if(!("IntersectionObserver" in window)){hs.forEach(function(h){h.classList.add("in")});return;}
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}})},{rootMargin:"0px 0px -15% 0px"});hs.forEach(function(h){o.observe(h)});})();

/* custom cursor: pointer devices only */
(function(){
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var c=document.querySelector(".cur");if(!c)return;
  var dot=c.querySelector(".cur__dot"),ring=c.querySelector(".cur__ring"),lab=ring.querySelector("em");
  document.documentElement.classList.add("has-cur");
  var x=-100,y=-100,rx=-100,ry=-100,shown=false;
  document.addEventListener("mousemove",function(e){x=e.clientX;y=e.clientY;dot.style.transform="translate3d("+x+"px,"+y+"px,0)";if(!shown){shown=true;rx=x;ry=y;c.classList.add("is-on");}});
  document.addEventListener("mouseleave",function(){c.classList.remove("is-on");shown=false;});
  (function loop(){rx+=(x-rx)*.16;ry+=(y-ry)*.16;ring.style.transform="translate3d("+rx+"px,"+ry+"px,0)";requestAnimationFrame(loop);})();
  document.addEventListener("mouseover",function(e){
    var t=e.target;
    var g=t.closest(".gal__item"),m=t.closest(".map iframe"),l=t.closest("a,button,select,label,.occ__list li"),f=t.closest("input,textarea");
    c.classList.toggle("is-view",!!g);c.classList.toggle("is-link",!g&&!!l);c.classList.toggle("is-hide",!!f||!!m);
    lab.textContent=g?"View":"";
  });
  document.addEventListener("mousedown",function(){c.classList.add("is-down")});
  document.addEventListener("mouseup",function(){c.classList.remove("is-down")});
})();

/* hero: photo drifts and melts into kumkum while scrolling (direct, no easing lag) */
(function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var fig=document.querySelector(".hero__img"),hero=document.querySelector(".hero");if(!fig)return;
  var h=hero.offsetHeight,ticking=false,last=-1;
  window.addEventListener("resize",function(){h=hero.offsetHeight;});
  function frame(){ticking=false;var y=window.scrollY;if(y===last)return;last=y;
    var p=Math.min(1,y/h);if(y>h*1.1)return;
    fig.style.transform="translate3d(0,"+(y*.4).toFixed(1)+"px,0) scale("+(1+p*.1).toFixed(4)+")";
    hero.style.setProperty("--p",p.toFixed(3));}
  window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(frame);}},{passive:true});
  frame();
})();
/* reviews: count up, stars, rotating quotes, glow follows pointer */
(function(){
  var sec=document.querySelector(".words");if(!sec)return;
  var quotes=sec.querySelectorAll(".quote"),i=0,timer=null,DUR=4000;
  function show(n){quotes[i].classList.remove("is-on");i=(n+quotes.length)%quotes.length;quotes[i].classList.add("is-on");
    var bar=sec.querySelector(".quotes__bar i");bar.style.animation="none";void bar.offsetWidth;bar.style.animation="";}
  function start(){stop();timer=setInterval(function(){show(i+1)},DUR);}
  function stop(){if(timer)clearInterval(timer);timer=null;}
  sec.querySelectorAll(".qbtn").forEach(function(b){b.addEventListener("click",function(){show(i+ +b.dataset.dir);start();});});
  sec.addEventListener("mouseenter",function(){sec.classList.add("is-paused");stop();});
  sec.addEventListener("mouseleave",function(){sec.classList.remove("is-paused");start();});
  var glow=sec.querySelector(".words__glow");
  sec.addEventListener("mousemove",function(e){var r=sec.getBoundingClientRect();glow.style.transform="translate3d("+(e.clientX-r.left)+"px,"+(e.clientY-r.top)+"px,0)";});
  function countUp(el){var to=parseFloat(el.dataset.count),dec=+el.dataset.dec,t0=null;
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400),v=to*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec);if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);}
  var done=false;
  function go(){if(done)return;done=true;sec.classList.add("is-live");sec.querySelectorAll("[data-count]").forEach(countUp);start();}
  if("IntersectionObserver" in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){go();o.disconnect();}},{threshold:.3});o.observe(sec);}else go();
})();

/* hall album: photos drift at different speeds while scrolling */
(function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||window.innerWidth<1021)return;
  var figs=[].slice.call(document.querySelectorAll(".hall figure")),speeds=[-0.05,0.03,0.08];
  var ticking=false;
  function upd(){ticking=false;var vh=window.innerHeight;
    figs.forEach(function(f,i){var r=f.getBoundingClientRect();var c=(r.top+r.height/2-vh/2);
      if(r.bottom<-200||r.top>vh+200)return;f.style.setProperty("--y",(c*speeds[i]).toFixed(1)+"px");});}
  window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(upd);}},{passive:true});upd();
})();

/* gallery carousel */
(function(){
  var track=document.getElementById("car-track");if(!track)return;
  var slides=[].slice.call(track.children),now=document.getElementById("car-now"),prog=document.getElementById("car-prog");
  var btns=document.querySelectorAll(".car__btn");
  function step(){var s=slides[0],gap=parseFloat(getComputedStyle(track).columnGap)||0;return s.getBoundingClientRect().width+gap;}
  function current(){var x=track.scrollLeft,best=0,d=1e9;slides.forEach(function(s,i){var dd=Math.abs(s.offsetLeft-track.offsetLeft-x);if(dd<d){d=dd;best=i;}});return best;}
  function update(){var max=track.scrollWidth-track.clientWidth,x=track.scrollLeft;
    var i=x>=max-4?slides.length-1:current();now.textContent=String(i+1).padStart(2,"0");
    prog.style.transform="scaleX("+(max>0?Math.max(.08,x/max):1)+")";
    btns[0].disabled=x<=4;btns[1].disabled=x>=max-4;}
  btns.forEach(function(b){b.addEventListener("click",function(){
    var i=current()+ +b.dataset.dir;i=Math.max(0,Math.min(slides.length-1,i));
    track.scrollTo({left:slides[i].offsetLeft-track.offsetLeft,behavior:"smooth"});});});
  var t=null;track.addEventListener("scroll",function(){if(t)return;t=requestAnimationFrame(function(){t=null;update();});},{passive:true});
  track.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){btns[1].click();}else if(e.key==="ArrowLeft"){btns[0].click();}});
  /* mouse drag on desktop */
  var down=false,sx=0,sl=0,moved=false;
  track.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")return;down=true;moved=false;sx=e.clientX;sl=track.scrollLeft;track.classList.add("is-drag");});
  window.addEventListener("pointermove",function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5)moved=true;track.scrollLeft=sl-dx;});
  window.addEventListener("pointerup",function(){if(!down)return;down=false;track.classList.remove("is-drag");});
  track.addEventListener("click",function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false;}},true);
  update();window.addEventListener("resize",update);
})();

/* occasions: photo follows the cursor on hover (pointer devices only) */
(function(){
  var peek=document.querySelector(".occ__peek");if(!peek)return;
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var img=peek.querySelector("img"),px=0,py=0,tx=0,ty=0,raf=null;
  document.querySelectorAll(".occ__list li[data-img]").forEach(function(li){var p=new Image();p.src=li.dataset.img;});
  function follow(){px+=(tx-px)*.18;py+=(ty-py)*.18;peek.style.left=px+"px";peek.style.top=py+"px";
    raf=Math.abs(tx-px)+Math.abs(ty-py)>.5?requestAnimationFrame(follow):null;}
  document.querySelectorAll(".occ__list li[data-img]").forEach(function(li){
    li.addEventListener("mouseenter",function(e){if(img.getAttribute("src")!==li.dataset.img)img.src=li.dataset.img;
      if(!peek.classList.contains("is-on")){px=tx=e.clientX+180;py=ty=e.clientY;peek.style.left=px+"px";peek.style.top=py+"px";}
      peek.classList.add("is-on");});
    li.addEventListener("mousemove",function(e){tx=e.clientX+180;ty=e.clientY;if(!raf)raf=requestAnimationFrame(follow);});
    li.addEventListener("mouseleave",function(){peek.classList.remove("is-on");});
  });
  var mx=0,my=0;document.addEventListener("mousemove",function(e){mx=e.clientX;my=e.clientY;},{passive:true});
  window.addEventListener("scroll",function(){var el=document.elementFromPoint(mx,my),li=el&&el.closest(".occ__list li[data-img]");
    if(!li){peek.classList.remove("is-on");return;}
    if(img.getAttribute("src")!==li.dataset.img)img.src=li.dataset.img;peek.classList.add("is-on");},{passive:true});
})();
