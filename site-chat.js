(() => {
  const topics = [
    [/prompt/i, "Prompt Engineering has a course preview and is priced at ₹499.", [["Preview Prompt Engineering", "/courses/prompt-engineering"]]],
    [/film|movie/i, "Filmmaking with AI has a course preview and is priced at ₹899.", [["Preview Filmmaking with AI", "/courses/filmmaking-with-ai"]]],
    [/basic|zero to hero/i, "AI Basics: Zero to Hero has a course preview and is priced at ₹699.", [["Preview AI Basics", "/courses/ai-basics-zero-to-hero"]]],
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
      :host { position:fixed; right:max(.75rem,env(safe-area-inset-right)); bottom:max(.75rem,env(safe-area-inset-bottom)); z-index:1000; color:#45494d; font:16px/1.5 system-ui,sans-serif; }
      * { box-sizing:border-box; }
      [hidden] { display:none !important; }
      button,input { font:inherit; }
      button { border:0; cursor:pointer; color:#171717; }
      button:focus-visible,a:focus-visible { outline:3px solid #4554bd; outline-offset:2px; }
      #panel { display:flex; flex-direction:column; width:min(510px,calc(100vw - 1.5rem)); height:min(778px,calc(100dvh - 2rem - env(safe-area-inset-bottom))); background:white; border:1px solid #dedee2; border-radius:18px; box-shadow:0 12px 60px #16162530; overflow:hidden; }
      header { display:flex; align-items:center; justify-content:space-between; gap:.35rem; padding:.8rem 1rem; color:#191919; }
      header strong { display:flex; align-items:center; gap:.55rem; font-weight:600; }
      header b { display:grid; place-items:center; width:24px; height:24px; border-radius:50%; background:#f58d42; font-size:18px; }
      .icon { width:36px; height:36px; border-radius:50%; background:#f1f1f2; font-size:22px; line-height:1; }
      #log { flex:1; overflow:auto; overflow-wrap:anywhere; padding:clamp(1rem,5vh,2.5rem) 1.2rem .75rem; }
      p { margin:0 0 .9rem; }
      #log div { margin-bottom:1rem; }
      #log div p:first-child { width:fit-content; margin-left:auto; border-radius:1rem; padding:.55rem .85rem; background:#f2f2f5; color:#272731; }
      a { display:block; color:#573990; margin:.35rem 0; }
      #choices { padding:.4rem 1rem; }
      #choices button { background:#f1f1f2; border-radius:20px; padding:.4rem .7rem; margin:.15rem; }
      form { display:flex; align-items:center; gap:.4rem; margin:.75rem 1rem .35rem; padding:.4rem .5rem .4rem 1rem; border:1.5px solid transparent; border-radius:28px; background:linear-gradient(white,white) padding-box,linear-gradient(100deg,#41cde1,#96d781,#ffb859,#ed87cf,#7374ff) border-box; box-shadow:0 4px 18px #6454ae26; }
      form:focus-within { box-shadow:0 0 0 2px #7269db55; }
      input { flex:1; min-width:0; height:38px; border:0; outline:0; background:white; color:#202029; }
      small { text-align:center; font-size:11px; color:#626271; margin:0 0 .7rem; }
      #toggle { display:grid; place-items:center; margin-left:auto; width:3.75rem; height:3.75rem; padding:0; border-radius:50%; background:#f58d42; font-weight:700; font-size:20px; box-shadow:0 4px 20px #0004; }
    </style>
    <section id="panel" hidden aria-label="Collabit site assistant">
      <header><button class="icon" id="topics" aria-label="Toggle suggested questions" aria-controls="choices" aria-expanded="true">»</button>
        <strong><b aria-hidden="true">c</b>Collabit Media</strong>
        <span><button class="icon" id="reset" aria-label="New conversation" title="New conversation">+</button>
        <button class="icon" id="close" aria-label="Minimize chat" title="Minimize chat">⌄</button></span>
      </header>
      <div id="log" role="log" aria-live="polite"><p>Hey! Welcome to Collabit Media. Curious about AI basics, prompt engineering, or making films with AI? I can help you explore our course previews, with prices starting at ₹499. What would you like to learn?</p></div>
      <div id="choices" role="group" aria-label="Suggested questions"></div>
      <form><input aria-label="Your question" placeholder="Ask about Collabit Media…" maxlength="500" required><button class="icon" aria-label="Send message">↑</button></form>
      <small>Automated site assistant</small>
    </section>
    <button id="toggle" aria-label="Open chat" aria-expanded="false" aria-controls="panel">
      <svg aria-hidden="true" focusable="false" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 3.5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"/>
        <path d="M7 8.5h10M7 12.5h6"/>
      </svg>
    </button>`;
  document.body.append(host);
  const panel = widget.querySelector("#panel");
  const toggle = widget.querySelector("#toggle");
  const input = widget.querySelector("input");
  const log = widget.querySelector("#log");
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.hidden = open;
    (open ? input : toggle).focus();
  }
  const choices = widget.querySelector("#choices");
  const topicsButton = widget.querySelector("#topics");
  function showTopics(show) {
    choices.hidden = !show;
    topicsButton.setAttribute("aria-expanded", String(show));
  }
  const firstQuestions = ["What courses can I preview?", "What services do you offer?", "Where can I read your articles?"];
  function suggest(questions) {
    choices.replaceChildren(...questions.map(question => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = question;
      return button;
    }));
  }
  function nextQuestions(match) {
    const links = match?.[2] || [];
    if (links.some(([, url]) => url === "/course")) {
      return ["How much is AI Basics?", "Tell me about Prompt Engineering", "What is Filmmaking with AI?"];
    }
    if (links.some(([, url]) => url.startsWith("/courses/"))) {
      return ["What other courses can I preview?", "Where can I watch your videos?"];
    }
    if (links.some(([, url]) => url === "/services")) {
      return ["How can I contact the team?", "Where can I see your products?"];
    }
    return firstQuestions;
  }
  suggest(firstQuestions);
  const welcome = log.firstElementChild;
  topicsButton.addEventListener("click", () => showTopics(choices.hidden));
  widget.querySelector("#close").addEventListener("click", () => setOpen(false));
  widget.querySelector("#reset").addEventListener("click", () => {
    log.replaceChildren(welcome);
    input.value = "";
    suggest(firstQuestions);
    showTopics(true);
    input.focus();
  });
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
    suggest(nextQuestions(match));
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
