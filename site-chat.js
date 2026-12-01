(() => {
  const topics = [
    [/prompt/i, "Prompt Engineering is coming soon at ₹499.", [["Preview Prompt Engineering", "/courses/prompt-engineering"]]],
    [/film|movie/i, "Filmmaking with AI is coming soon at ₹899.", [["Preview Filmmaking with AI", "/courses/filmmaking-with-ai"]]],
    [/basic|zero to hero/i, "AI Basics: Zero to Hero is coming soon at ₹699.", [["Preview AI Basics", "/courses/ai-basics-zero-to-hero"]]],
    [/course|price|cost|enrol|learn|fee|class/i, "Explore the course outlines and upcoming prices.", [["AI Basics · ₹699", "/courses/ai-basics-zero-to-hero"], ["Prompt Engineering · ₹499", "/courses/prompt-engineering"], ["Filmmaking with AI · ₹899", "/courses/filmmaking-with-ai"], ["All courses", "/course"]]],
    [/youtube|video/i, "Watch Collabit Media on YouTube.", [["Open our channel", "https://www.youtube.com/channel/UCsr6v_O2If_po_cNKwXWcXw/"]]],
    [/blog|article|read/i, "Our blog covers practical uses of AI for work and small businesses.", [["Browse articles", "/blog"]]],
    [/contact|brief|team|human|quote/i, "You can prepare a project brief from the contact section on our homepage.", [["Prepare a project brief", "/#contact"]]],
    [/service|website|develop|marketing|project/i, "We offer website development, app and MVP development, and digital marketing.", [["Explore services", "/services"]]],
    [/product|apps?|fitmaker|mybrain/i, "Explore our apps and client work in the product catalog.", [["View products", "/products"]]]
  ];

  const host = document.createElement("div");
  const widget = host.attachShadow({mode: "open"});
  widget.innerHTML = `
    <style>
      :host { position:fixed; right: max(1rem,env(safe-area-inset-right)); bottom:max(1rem,env(safe-area-inset-bottom)); z-index:1000; font:18px/1.5 system-ui,sans-serif; color:#f4f2ee; }
      * { box-sizing:border-box; }
      button,input { font:inherit; }
      button { border:0; border-radius:1.5rem; background:#f08a3c; color:#07070a; cursor:pointer; padding:.6rem .9rem; font-weight:650; }
      button:focus-visible,a:focus-visible,input:focus-visible { outline:3px solid #ffad72; outline-offset:2px; }
      #panel { width:min(30rem,calc(100vw - 2rem)); height:min(37rem,calc(100dvh - 7rem - env(safe-area-inset-bottom))); overflow:auto; display:flex; flex-direction:column; gap:.75rem; padding:1rem; margin-bottom:.6rem; background:#170f0c; border:1px solid #776456; border-radius:1rem; box-shadow:0 8px 30px #0005; }
      #panel[hidden] { display:none; }
      #toggle { display:block; margin-left:auto; min-width:8rem; min-height:3.75rem; font-size:1.25rem; box-shadow:0 4px 20px #0005; }
      #panel > strong { font-size:1.375rem; }
      #panel button, input { min-height:2.75rem; }
      #log { flex:1 0 3rem; overflow:auto; overflow-wrap:anywhere; }
      p { margin:.3rem 0 .7rem; }
      a { display:block; color:#ffad72; margin:.25rem 0; }
      #choices, form { display:flex; flex-wrap:wrap; gap:.4rem; }
      #choices button { font-size:1rem; background:#39271d; color:#f4f2ee; }
      input { flex:1; min-width:0; border:1px solid #786a60; border-radius:.6rem; padding:.55rem; background:#fff; color:#17100c; }
    </style>
    <section id="panel" hidden aria-label="Collabit site assistant">
      <strong>Collabit site assistant</strong>
      <div id="log" role="log" aria-live="polite"><p>Looking for a course, article, or service? Ask me or choose a topic.</p></div>
      <div id="choices"><button>Courses</button><button>Services</button><button>Blog</button><button>Contact</button></div>
      <form><input aria-label="Your question" placeholder="Ask about the site…" maxlength="500" required><button>Send</button></form>
    </section>
    <button id="toggle" aria-expanded="false" aria-controls="panel">Chat</button>`;
  document.body.append(host);
  const panel = widget.querySelector("#panel");
  const toggle = widget.querySelector("#toggle");
  const input = widget.querySelector("input");
  const log = widget.querySelector("#log");
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close chat" : "Chat";
    (open ? input : toggle).focus();
  }
  function answer(question) {
    if (!question) return;
    const match = topics.find(([pattern]) => pattern.test(question));
    const reply = document.createElement("div");
    const asked = document.createElement("p");
    asked.textContent = "You: " + question;
    const message = document.createElement("p");
    message.textContent = match ? match[1] : "I can help you find information on this site. Try a course name, services, articles, or contact.";
    reply.append(asked, message);
    for (const [label, url] of match?.[2] || []) {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      reply.append(link);
    }
    log.append(reply);
    log.scrollTop = log.scrollHeight;
  }
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  widget.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
  widget.querySelector("#choices").addEventListener("click", event => {
    if (event.target.matches("button")) answer(event.target.textContent);
  });
  widget.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    answer(input.value.trim());
    input.value = "";
    input.focus();
  });
})();
