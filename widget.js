// 홈페이지 우하단 챗봇 위젯
// 사용법: <script src="widget.js" defer></script> 한 줄. API 키는 여기 없다.
(function () {
  "use strict";
  var PROXY_URL = "https://centricwave-chatbot.csams185.workers.dev";
  var BURGUNDY = "#7D1935";
  var FAQ = [
    "폐쇄망에서도 쓸 수 있나요?",
    "CAD 도면 비교와 BOM 추출이 되나요?",
    "30분 무료 진단은 어떻게 신청하나요?",
  ];

  var style = document.createElement("style");
  style.textContent =
    "#cw-chat-btn{position:fixed;right:20px;bottom:20px;z-index:9999;background:" + BURGUNDY +
    ";color:#fff;border:0;border-radius:999px;padding:14px 20px;font-size:15px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)}" +
    "#cw-chat-box{position:fixed;right:20px;bottom:84px;z-index:9999;width:min(360px,calc(100vw - 40px));max-height:min(560px,calc(100vh - 120px));display:none;flex-direction:column;background:#fff;border:1px solid #e5e0da;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.2);overflow:hidden;font-family:inherit}" +
    "#cw-chat-head{background:" + BURGUNDY + ";color:#fff;padding:14px 16px;font-weight:700}" +
    "#cw-chat-log{padding:14px 16px;overflow-y:auto;font-size:14px;line-height:1.6;color:#222}" +
    "#cw-chat-log .q{text-align:right;margin:8px 0}" +
    "#cw-chat-log .q span{display:inline-block;background:#f3e9ec;border-radius:12px;padding:8px 12px}" +
    "#cw-chat-log .a{margin:8px 0;white-space:pre-wrap}" +
    ".cw-faq{display:block;width:100%;text-align:left;margin:6px 0;padding:9px 12px;border:1px solid " + BURGUNDY +
    ";color:" + BURGUNDY + ";background:#fff;border-radius:999px;cursor:pointer;font-size:13px}" +
    "#cw-chat-foot{border-top:1px solid #eee;padding:10px 12px}" +
    "#cw-chat-note{font-size:11px;color:#888;margin:0 0 8px}" +
    "#cw-chat-row{display:flex;gap:8px}" +
    "#cw-chat-input{flex:1;border:1px solid #ddd;border-radius:999px;padding:10px 14px;font-size:14px}" +
    "#cw-chat-send{background:" + BURGUNDY + ";color:#fff;border:0;border-radius:999px;padding:10px 16px;cursor:pointer}" +
    "#cw-chat-diag{display:block;margin-top:8px;font-size:13px;color:" + BURGUNDY + ";font-weight:700}";
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.id = "cw-chat-btn";
  btn.type = "button";
  btn.textContent = "AI에게 물어보기";

  var box = document.createElement("div");
  box.id = "cw-chat-box";
  box.innerHTML =
    '<div id="cw-chat-head">CentricAI Suite 안내</div>' +
    '<div id="cw-chat-log"><p>CentricAI Suite 도입·기능을 물어보세요 (가상 공개 FAQ 기반)</p><div id="cw-faqs"></div></div>' +
    '<div id="cw-chat-foot">' +
    '<p id="cw-chat-note">회사 기밀·개인정보는 입력하지 마세요.</p>' +
    '<div id="cw-chat-row"><input id="cw-chat-input" type="text" placeholder="질문을 입력하세요" maxlength="1000">' +
    '<button id="cw-chat-send" type="button">전송</button></div>' +
    '<a id="cw-chat-diag" href="diagnosis.html">30분 무료 진단 신청</a></div>';

  document.body.appendChild(btn);
  document.body.appendChild(box);

  var log = box.querySelector("#cw-chat-log");
  var input = box.querySelector("#cw-chat-input");
  var sendBtn = box.querySelector("#cw-chat-send");
  var faqWrap = box.querySelector("#cw-faqs");

  FAQ.forEach(function (q) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "cw-faq";
    b.textContent = q;
    b.addEventListener("click", function () { ask(q); });
    faqWrap.appendChild(b);
  });

  btn.addEventListener("click", function () {
    box.style.display = box.style.display === "flex" ? "none" : "flex";
    if (box.style.display === "flex") input.focus();
  });

  function addMsg(cls, text) {
    var div = document.createElement("div");
    div.className = cls;
    if (cls === "q") {
      var span = document.createElement("span");
      span.textContent = text;
      div.appendChild(span);
    } else {
      div.textContent = text;
    }
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  var busy = false;
  function ask(question) {
    var q = (question || "").trim();
    if (!q || busy) return;
    busy = true;
    sendBtn.disabled = true;
    addMsg("q", q);
    var waiting = addMsg("a", "답변을 찾고 있어요…");
    fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: q }),
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        waiting.textContent = data.answer || data.error || "잠시 후 다시 시도해 주세요";
      })
      .catch(function () {
        waiting.textContent = "잠시 후 다시 시도해 주세요";
      })
      .finally(function () {
        busy = false;
        sendBtn.disabled = false;
        log.scrollTop = log.scrollHeight;
      });
  }

  sendBtn.addEventListener("click", function () {
    ask(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      ask(input.value);
      input.value = "";
    }
  });
})();
