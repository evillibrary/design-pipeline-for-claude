// A chat window for scenes that show someone working with an AI chat app, and a progress bar of
// stages. Load after scene.js, with chat.css. A generic dark chat look: no product logos.
//
//   const chat = Chat.make(stage, { top: 320, bottom: 1530, title: "Design run" });
//   chat.script([
//     { kind: "reply", text: "Earlier answer", history: true },           // already there at the start
//     { kind: "user", text: "make an 8-bit theme", typeAt: 0.3 },         // typed in, then sent
//     { kind: "user", text: "pasted\nlines", pasteAt: 0.3, at: 0.9 },    // pasted in, sent at 0.9
//     { kind: "working", at: 1.6, until: 3.2 },                          // "Working" while it runs
//     { kind: "status", text: "Read `bassline.html`", at: 1.8 },         // one step it took
//     { kind: "status", text: "Screenshot not allowed", at: 2.2, no: true },
//     { kind: "reply", text: "Done. `index.html` has it.", at: 3.2 },    // its answer (\n\n = new paragraph)
//   ]);
//   render(t) { chat.render(t); }       cues: [...chat.cues(), ...]
//
// Text in backticks shows as a file name. Each part slides in as it arrives and the log scrolls
// up to keep the newest part in view, as a chat app does.
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const el = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; };
  const SEND = `<svg viewBox="0 0 24 24" fill="none" stroke="#1d1d1b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>`;

  function make(parent, { top = 320, bottom = 1530, title = "New chat", placeholder = "Reply…", cps = 34 } = {}) {
    const card = el("chat");
    card.style.top = top + "px"; card.style.height = bottom - top + "px";
    card.innerHTML = `<div class="chat-top"><span class="dots"><i></i><i></i><i></i></span><span class="title">${esc(title)}</span></div>
      <div class="chat-view"><div class="chat-log"></div></div>
      <div class="chat-box"><div class="chat-input"><div class="field"></div><div class="chat-send">${SEND}</div></div></div>`;
    parent.append(card);
    const view = card.querySelector(".chat-view"), log = card.querySelector(".chat-log");
    const field = card.querySelector(".field"), send = card.querySelector(".chat-send");
    let items = [];

    const chat = {
      el: card,
      script(list) {
        items = list.map((it) => {
          it = { ...it };
          if (it.kind === "user") {
            if (it.typeAt != null && it.at == null) it.at = it.typeAt + it.text.length / (it.cps || cps) + 0.3;
            if (it.history) it.at = -1;
          } else if (it.history) it.at = -1;
          const wrap = el("chat-item chat-" + it.kind), inner = document.createElement("div");
          if (it.kind === "user") inner.innerHTML = `<div class="bubble${it.pasteAt != null ? " paste" : ""}">${esc(it.text)}</div>`;
          else if (it.kind === "reply") inner.innerHTML = `<div class="text">${it.text.split(/\n\n/).map((p) => `<p>${inline(p)}</p>`).join("")}</div>`;
          else if (it.kind === "status") inner.innerHTML = `<span class="mark${it.no ? " no" : ""}"></span><span>${inline(it.text)}</span>`;
          else if (it.kind === "working") inner.innerHTML = `<span class="pulse"><i></i><i></i><i></i></span><span>${esc(it.label || "Working…")}</span>`;
          wrap.append(inner); log.append(wrap);
          return { ...it, wrap, inner, h: 0 };
        });
        return chat;
      },
      // Sound cues for what happens in the chat: soft key clicks while typing, a pop on send, a
      // tick for each step, a soft pop when the answer comes.
      cues({ keys = true } = {}) {
        const out = [];
        for (const it of items) {
          if (it.at < 0) continue;
          if (it.kind === "user") {
            if (keys && it.typeAt != null) {
              const n = it.text.length, c = it.cps || cps;
              for (let i = 0; i < n; i += 2) if (it.text[i] !== " ") out.push({ at: it.typeAt + i / c, sound: "tick", freq: 2600 + ((i * 37) % 7) * 90, gain: 0.16, pan: 0.15 });
            }
            if (it.pasteAt != null) out.push({ at: it.pasteAt, sound: "tick", freq: 1700, gain: 0.4 });
            out.push({ at: it.at, sound: "pop", gain: 0.55 });
          } else if (it.kind === "status") out.push({ at: it.at, sound: "tick", freq: 2200, gain: 0.3 });
          else if (it.kind === "reply") out.push({ at: it.at, sound: "pop", gain: 0.35 });
        }
        return out;
      },
      render(t) {
        const { range, ease } = Scene;
        // The heights each part takes once it's in (measured once the fonts are in).
        for (const it of items) if (!it.h) { it.wrap.style.height = "auto"; it.h = it.inner.offsetHeight; }
        let total = 0;
        for (const it of items) {
          const end = it.kind === "working" ? it.until ?? Infinity : Infinity;
          // The row opens first, then its words fade in, so no line shows half cut off.
          const pin = it.at < 0 ? 1 : range(t, it.at, it.at + 0.22, ease.out);
          const fin = it.at < 0 ? 1 : range(t, it.at + 0.14, it.at + 0.36);
          const pout = end === Infinity ? 0 : range(t, end - 0.05, end + 0.2, ease.inOut);
          const p = Math.max(0, pin - pout);
          it.wrap.style.height = it.h * p + "px";
          it.inner.style.opacity = it.kind === "working" ? Math.max(0, fin - pout) : fin;
          total += it.h * p;
          if (it.kind === "working") it.inner.querySelectorAll(".pulse i").forEach((d, i) => {
            d.style.opacity = 0.35 + 0.65 * Math.max(0, Math.sin((t * 2.4 - i * 0.22) * Math.PI * 2));
          });
        }
        log.style.transform = `translateY(${Math.min(0, view.clientHeight - total - 46)}px)`;
        // The message box: what's being typed or pasted until it's sent.
        let text = "", typing = false, paste = false;
        for (const it of items) {
          if (it.kind !== "user" || it.at < 0 || t >= it.at) continue;
          if (it.typeAt != null && t >= it.typeAt) { text = Scene.typed(t, it.typeAt, it.text, it.cps || cps); typing = true; }
          if (it.pasteAt != null && t >= it.pasteAt) { text = it.text; paste = true; }
          break;
        }
        const caret = typing ? `<span class="caret"></span>` : "";
        field.classList.toggle("paste", paste);
        field.innerHTML = text ? esc(text) + caret : `<span class="ph">${esc(placeholder)}</span>`;
        send.classList.toggle("on", !!text);
      },
    };
    return chat;
  }

  // The progress bar: stages in a row, the current one wide and named, earlier ones ticked.
  //   const bar = Chat.stages(stage, ["Understand", ...], { top: 176 });
  //   bar.set(2, p)   // stage 2 (counting from 0) is current; p (0 to 1) is how far the move
  //                   // from stage 1 has got. -1 = none started.
  function stages(parent, names, { top = 176, narrow = 96, gap = 8, width = 880 } = {}) {
    const box = el("stages abs");
    box.style.top = top + "px";
    const segs = names.map((name, i) => {
      const s = el("seg", `<span class="n">${i + 1}</span><span class="name">${esc(name)}</span>`);
      box.append(s);
      return s;
    });
    parent.append(box);
    const n = names.length, wide = width - (n - 1) * narrow - (n - 1) * gap, even = (width - (n - 1) * gap) / n;
    const widths = (c) => names.map((_, i) => (c < 0 || c >= n ? even : i === c ? wide : narrow));
    return {
      el: box,
      set(c, p = 1) {
        const a = widths(c - 1), b = widths(c), e = Scene.ease.inOut(Scene.clamp(p));
        let x = 0;
        segs.forEach((s, i) => {
          const w = Scene.lerp(a[i], b[i], e);
          s.style.left = x + "px"; s.style.width = w + "px";
          // The name, only when all of it fits: it fades out before the segment starts to cut it.
          const need = s.firstChild.offsetWidth + s.lastChild.offsetWidth + 14 + 40;
          s.lastChild.style.opacity = Scene.clamp((w - need) / 40);
          x += w + gap;
          const cur = p < 0.5 ? c - 1 : c;
          s.classList.toggle("done", i < cur);
          s.classList.toggle("now", i === cur);
        });
      },
    };
  }

  window.Chat = { make, stages };
})();
