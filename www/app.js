
const $ = id => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");

let questions = [];
let current = 0;
let playing = false;
let showAnswer = false;
let startedAt = 0;
let raf = 0;
let exporting = false;
let revealTimeout = 0;

const letters = ["A", "B", "C", "D"];

function timerSeconds() {
  const value = Number($("timer")?.value || 10);
  return Number.isFinite(value) && value > 0 ? value : 10;
}

function remainingSeconds() {
  if (showAnswer) return 0;
  const elapsed = (Date.now() - startedAt) / 1000;
  return Math.max(0, Math.ceil(timerSeconds() - elapsed));
}

function setStatus(s) {
  $("status").textContent = s;
}

function channelName() {
  return $("channel").value === "custom"
    ? ($("customName").value.trim() || "MD Quiz Show")
    : $("channel").value;
}

function addQuestion(q) {
  questions.push(q);
  renderList();
  drawFrame();
  setStatus(`${questions.length} प्रश्न जोड़े गए हैं।`);
}

function readForm() {
  return {
    q: $("question").value.trim(),
    opts: [
      $("a").value.trim(),
      $("b").value.trim(),
      $("c").value.trim(),
      $("d").value.trim()
    ],
    correct: +$("correct").value
  };
}

function renderList() {
  $("questionList").innerHTML = questions.map((q, i) =>
    `<div class="qitem">
      <strong>${i + 1}. ${escapeHtml(q.q)}</strong><br>
      <small>सही उत्तर: ${letters[q.correct]} — ${escapeHtml(q.opts[q.correct])}</small>
    </div>`
  ).join("");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function rounded(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function wrap(text, x, y, maxW, lineH, maxLines = 3) {
  ctx.textAlign = "center";
  const words = String(text).split(/\s+/);
  let line = "";
  let lines = [];

  for (const word of words) {
    const t = line ? line + " " + word : word;

    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = t;
    }
  }

  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineH);
  });
}

function wrapOption(t, x, y, w, lineH, max) {
  ctx.textAlign = "left";
  const words = String(t).split(/\s+/);
  let line = "";
  let lines = [];

  for (const word of words) {
    const test = line ? line + " " + word : word;

    if (ctx.measureText(test).width > w && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);

  lines.slice(0, max).forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineH);
  });
}

function drawFrame() {
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#06132e");
  g.addColorStop(0.5, "#102c5b");
  g.addColorStop(1, "#030916");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Stage lights
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = "#f6c453";
    ctx.beginPath();
    ctx.moveTo(90 + i * 135, 0);
    ctx.lineTo(20 + i * 135, H * 0.55);
    ctx.lineTo(160 + i * 135, H * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Golden border
  ctx.strokeStyle = "#dcae49";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  // Channel banner
  rounded(45, 45, W - 90, 78, 18, "#07142e", "#f6c453");

  ctx.fillStyle = "#ffe7a0";
  ctx.font = "bold 28px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(channelName(), W / 2, 94);

  const q = questions[current];

  if (!q) {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 52px system-ui";
    wrap("MD QUIZ SHOW", W / 2, H * 0.43, W - 100, 65, 2);

    ctx.font = "28px system-ui";
    ctx.fillStyle = "#f6c453";
    ctx.fillText("अपना पहला प्रश्न जोड़ें", W / 2, H * 0.52);
    return;
  }

  ctx.fillStyle = "#f6c453";
  ctx.font = "bold 25px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(
    `QUESTION ${current + 1} / ${questions.length}`,
    W / 2,
    190
  );

  // Question panel
  rounded(48, 230, W - 96, 260, 28, "#102b59", "#f6c453");

  ctx.fillStyle = "#fff";
  ctx.font = "bold 38px system-ui";
  wrap(q.q, W / 2, 325, W - 150, 52, 4);

  // Options
  const optY = 545;
  const cardH = 125;
  const gap = 22;

  q.opts.forEach((o, i) => {
    const y = optY + i * (cardH + gap);
    const isCorrect = i === q.correct;

    const fill = showAnswer
      ? (isCorrect ? "#087b4c" : "#17243d")
      : "#122f61";

    const stroke = showAnswer && isCorrect
      ? "#6cffb2"
      : "#5274a6";

    rounded(55, y, W - 110, cardH, 22, fill, stroke);

    ctx.textAlign = "left";
    ctx.fillStyle = "#f6c453";
    ctx.font = "bold 30px system-ui";
    ctx.fillText(letters[i], 88, y + 48);

    ctx.fillStyle = showAnswer && !isCorrect
      ? "#8a9ab4"
      : "#fff";

    ctx.font = "bold 28px system-ui";
    wrapOption(o, 145, y + 49, W - 210, 38, 2);

    if (showAnswer && isCorrect) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#8dffc1";
      ctx.font = "bold 28px system-ui";
      ctx.fillText("✓", W - 85, y + 75);
    }
  });

  // LIVE COUNTDOWN
  const seconds = remainingSeconds();
  const isFinalThree = seconds <= 3 && seconds > 0;

  const timerColor = showAnswer
    ? "#087b4c"
    : (isFinalThree ? "#d71935" : "#b72b3a");

  rounded(
    W / 2 - 68,
    H - 175,
    136,
    88,
    44,
    timerColor,
    "#ffe2a0"
  );

  ctx.fillStyle = "#fff";
  ctx.font = "bold 42px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(showAnswer ? "✓" : String(seconds), W / 2, H - 116);

  ctx.fillStyle = "#f6c453";
  ctx.font = "bold 24px system-ui";
  ctx.fillText(
    showAnswer ? "CORRECT ANSWER" : "MD GAME SHOW",
    W / 2,
    H - 55
  );
}

function advance() {
  if (!questions.length) return;

  current = (current + 1) % questions.length;
  showAnswer = false;
  drawFrame();
}

function stopPlayback() {
  playing = false;
  exporting = false;
  clearTimeout(revealTimeout);
  cancelAnimationFrame(raf);
}

function previewStep() {
  if (!playing) return;

  const elapsed = Date.now() - startedAt;

  if (elapsed >= timerSeconds() * 1000) {
    showAnswer = true;
    drawFrame();

    clearTimeout(revealTimeout);

    revealTimeout = setTimeout(() => {
      if (!playing) return;

      if (exporting && current >= questions.length - 1) {
        stopPlayback();

        if (
          window.activeRecorder &&
          window.activeRecorder.state !== "inactive"
        ) {
          window.activeRecorder.stop();
        }

        return;
      }

      advance();
      startedAt = Date.now();
      raf = requestAnimationFrame(previewStep);

    }, 1200);

    return;
  }

  // Redraw every frame so countdown updates
  drawFrame();
  raf = requestAnimationFrame(previewStep);
}

// Add question
$("addQuestion").onclick = () => {
  const q = readForm();

  if (!q.q || q.opts.some(x => !x)) {
    setStatus("कृपया प्रश्न और चारों विकल्प भरें।");
    return;
  }

  addQuestion(q);

  ["question", "a", "b", "c", "d"].forEach(id => {
    $(id).value = "";
  });
};

// Sample question
$("sample").onclick = () => {
  $("question").value = "भारत का संविधान कब लागू हुआ?";
  $("a").value = "15 अगस्त 1947";
  $("b").value = "26 जनवरी 1950";
  $("c").value = "26 नवंबर 1949";
  $("d").value = "2 अक्टूबर 1950";
  $("correct").value = "1";
};

// Clear questions
$("clear").onclick = () => {
  stopPlayback();
  questions = [];
  current = 0;
  showAnswer = false;
  renderList();
  drawFrame();
  setStatus("प्रश्न बैंक खाली कर दिया गया।");
};

// Start preview
$("preview").onclick = () => {
  if (!questions.length) {
    setStatus("पहले प्रश्न जोड़ें।");
    return;
  }

  stopPlayback();
  exporting = false;
  playing = true;
  current = 0;
  showAnswer = false;
  startedAt = Date.now();

  drawFrame();
  previewStep();

  setStatus(`${timerSeconds()} सेकंड का Preview चल रहा है।`);
};

// Pause
$("pause").onclick = () => {
  stopPlayback();
  drawFrame();
  setStatus("Preview रोक दिया गया।");
};

// Next question
$("next").onclick = () => {
  stopPlayback();
  advance();
};

// Platform selection
$("platform").onchange = () => {
  const p = $("platform").value;

  $("ratio").value =
    p === "youtube" ? "landscape" : "portrait";

  resizeCanvas();
  drawFrame();
};

$("ratio").onchange = () => {
  resizeCanvas();
  drawFrame();
};

$("channel").onchange = () => {
  $("customBox").hidden = $("channel").value !== "custom";
  drawFrame();
};

$("customName").oninput = drawFrame;

function resizeCanvas() {
  if ($("ratio").value === "landscape") {
    canvas.width = 1280;
    canvas.height = 720;
  } else {
    canvas.width = 720;
    canvas.height = 1280;
  }
}

// Download question bank
$("downloadBank").onclick = () => {
  const blob = new Blob(
    [JSON.stringify({ version: 1, questions }, null, 2)],
    { type: "application/json" }
  );

  downloadBlob(blob, "md-quiz-show-question-bank.json");
};

function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();

  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// Import question bank
$("importBank").onclick = () => $("loadBank").click();

$("loadBank").onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());

    if (!Array.isArray(data.questions)) throw Error();

    stopPlayback();
    questions = data.questions;
    current = 0;

    renderList();
    drawFrame();

    setStatus(`${questions.length} प्रश्न आयात हुए।`);
  } catch {
    setStatus("यह JSON प्रश्न बैंक सही प्रारूप में नहीं है।");
  }
};

$("count").onchange = () => {
  if ($("count").value !== "custom") {
    setStatus(
      `चुना गया लक्ष्य: ${$("count").value} प्रश्न। उपलब्ध प्रश्न: ${questions.length}।`
    );
  }
};

// Video recording (WebM test recording)
$("export").onclick = () => {
  if (!questions.length) {
    setStatus("रिकॉर्डिंग से पहले प्रश्न जोड़ें।");
    return;
  }

  if (!canvas.captureStream || !window.MediaRecorder) {
    setStatus("इस डिवाइस/ब्राउज़र में Canvas recording उपलब्ध नहीं है।");
    return;
  }

  stopPlayback();

  const stream = canvas.captureStream(25);

  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : "video/webm";

  let rec;

  try {
    rec = new MediaRecorder(stream, { mimeType: mime });
  } catch (e) {
    setStatus("रिकॉर्डिंग शुरू नहीं हो सकी: " + e.message);
    return;
  }

  const chunks = [];
  window.activeRecorder = rec;

  rec.ondataavailable = e => {
    if (e.data.size) chunks.push(e.data);
  };

  rec.onstop = () => {
    downloadBlob(
      new Blob(chunks, { type: "video/webm" }),
      "md-quiz-show-preview.webm"
    );

    stream.getTracks().forEach(t => t.stop());
    window.activeRecorder = null;

    setStatus(
      "WebM preview रिकॉर्डिंग डाउनलोड हुई। यह MP4/Gallery export नहीं है।"
    );
  };

  current = 0;
  showAnswer = false;
  playing = true;
  exporting = true;
  startedAt = Date.now();

  drawFrame();

  try {
    rec.start();

    setStatus(
      `${timerSeconds()} सेकंड प्रति प्रश्न की टेस्ट रिकॉर्डिंग चल रही है…`
    );

    previewStep();

  } catch (e) {
    stopPlayback();
    stream.getTracks().forEach(t => t.stop());
    setStatus("रिकॉर्डिंग शुरू नहीं हो सकी: " + e.message);
  }
};

resizeCanvas();
drawFrame();
