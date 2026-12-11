// A2 UI: screen rendering and button handlers. The UI never does CPU math.
// The private IIFE keeps helpers inside this file.
(function () {
  "use strict";

  var REGS16 = Cpu.REGS16;
  var FLAGS = Cpu.FLAG_NAMES;
  // Must match --line-height and the textarea padding in style.css.
  var lineHeight = 24;
  var padTop = 12;
  var currentLine = null;
  var dirty = true;
  var loaded = false;
  var codeInvalid = false;
  var lastError = null;
  var els = {};

  function cacheElements() {
    var ids = { source: "source", gutter: "gutter", lineHighlight: "line-highlight",
      registerGrid: "register-grid", flagRow: "flag-row", explanationPanel: "explanation-panel",
      explanationOp: "explanation-op", explanationText: "explanation-text", stepCount: "step-count",
      exampleSelect: "example-select", btnStep: "btn-step", btnRun: "btn-run", btnReset: "btn-reset" };
    Object.keys(ids).forEach(function (key) { els[key] = document.getElementById(ids[key]); });
  }
  function hex(value, digits) {
    var text = (value >>> 0).toString(16).toUpperCase();
    while (text.length < digits) text = "0" + text;
    return text.slice(-digits);
  }

  // Builds the register rows once; renderRegisters only updates numbers.
  function buildRegisters() {
    REGS16.forEach(function (name) {
      var half = name.charAt(0);
      var row = document.createElement("div");
      row.className = "register-row";
      row.setAttribute("data-reg-row", name);
      row.innerHTML = '<span class="reg-name">' + name + "</span>" +
        '<span class="reg-value" data-reg="' + name + '">0000</span><span class="reg-halves">' +
        "<span>" + half + 'H <b data-reg="' + half + 'H">00</b></span>' +
        "<span>" + half + 'L <b data-reg="' + half + 'L">00</b></span></span>';
      els.registerGrid.appendChild(row);
    });
  }

  // Builds the flag boxes once; renderFlags only updates on/off and text.
  function buildFlags() {
    FLAGS.forEach(function (flag) {
      var box = document.createElement("div");
      box.className = "flag";
      box.setAttribute("data-flag", flag);
      box.innerHTML = '<span class="flag-name">' + flag + '</span><span class="flag-value">0</span>';
      els.flagRow.appendChild(box);
    });
  }

  function setRegisterText(name, text) {
    var el = els.registerGrid.querySelector('[data-reg="' + name + '"]');
    if (el !== null) el.textContent = text; // missing halves are simply skipped
  }

  // 16-bit values are the truth; the 8-bit halves are views of the same number.
  function renderRegisters(state) {
    REGS16.forEach(function (name) {
      var value = state.regs[name] & 0xFFFF, half = name.charAt(0);
      setRegisterText(name, hex(value, 4));
      setRegisterText(half + "H", hex(value >> 8, 2));
      setRegisterText(half + "L", hex(value & 0xFF, 2));
    });
  }

  function renderFlags(state) {
    FLAGS.forEach(function (flag) {
      var box = els.flagRow.querySelector('[data-flag="' + flag + '"]');
      var value = state.flags[flag] ? 1 : 0;
      box.classList.toggle("on", value === 1);
      box.querySelector(".flag-value").textContent = String(value);
    });
  }

  function setExplanation(op, text) {
    els.explanationPanel.classList.remove("error");
    els.explanationOp.textContent = op;
    els.explanationText.textContent = text;
  }

  // Errors show "Error", the line number and a red marker on that line.
  function setError(line, message) {
    els.explanationPanel.classList.add("error");
    els.explanationOp.textContent = "Error";
    els.explanationText.textContent = (line === null ? "" : "Line " + line + ": ") + message;
    if (line === null) {
      setLine(null);
      return;
    }
    setLine(line);
    els.lineHighlight.classList.add("error");
    if (els.gutter.children[line - 1] !== undefined) els.gutter.children[line - 1].classList.add("error");
  }

  function setStepCount(count) { els.stepCount.textContent = String(count); }

  // Highlights the next line to run; null hides it when finished.
  function setLine(line) {
    currentLine = line;
    var rows = els.gutter.children;
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle("current", i + 1 === line);
      rows[i].classList.remove("error");
    }
    els.lineHighlight.classList.remove("error");
    if (line === null) {
      els.lineHighlight.style.display = "none";
      return;
    }
    els.lineHighlight.style.display = "block";
    els.lineHighlight.style.top = (padTop + (line - 1) * lineHeight) + "px";
  }

  // Rebuilds the gutter after a text change, then restores the marker.
  function buildGutter() {
    var count = els.source.value.split("\n").length;
    var html = "";
    for (var i = 1; i <= count; i++) html += '<div class="gutter-line">' + i + "</div>";
    els.gutter.innerHTML = html;
    els.gutter.scrollTop = els.source.scrollTop;
    setLine(currentLine);
  }

  // Flashes the rows and flag boxes that changed in the last step.
  function flashChanges(changes) {
    var marked = document.querySelectorAll(".changed");
    for (var i = 0; i < marked.length; i++) marked[i].classList.remove("changed");
    function mark(el) {
      if (el === null) return;
      el.classList.add("changed");
      setTimeout(function () { el.classList.remove("changed"); }, 900);
    }
    Object.keys(changes.regs).forEach(function (name) {
      mark(els.registerGrid.querySelector('[data-reg-row="' + name + '"]'));
    });
    Object.keys(changes.flags).forEach(function (name) {
      mark(els.flagRow.querySelector('[data-flag="' + name + '"]'));
    });
  }

  function applyState() {
    var state = Sim.getState();
    renderRegisters(state); renderFlags(state); setStepCount(state.steps);
  }

  function setButtons(step, run, reset) {
    els.btnStep.disabled = !step; els.btnRun.disabled = !run; els.btnReset.disabled = !reset;
  }

  // Parses the editor text; on success the CPU is reset and ready for Step.
  function loadFromEditor() {
    var result = Sim.load(els.source.value);
    if (!result.ok) {
      codeInvalid = true; loaded = false; dirty = false;
      lastError = result.errors[0];
      applyState();
      setError(lastError.line, lastError.message);
      setButtons(false, false, true);
      return false;
    }
    codeInvalid = false; loaded = true; dirty = false; lastError = null;
    applyState();
    var program = Sim.getProgram();
    if (program.length === 0) {
      setLine(null);
      setExplanation("Ready", "The program is empty. Type an instruction or choose an example.");
      setButtons(false, false, false);
      return false;
    }
    setLine(program[0].line);
    setExplanation("Ready", "Press Step to run the first instruction.");
    setButtons(true, true, true);
    return true;
  }

  // Executes one instruction, reloading edited code first if needed.
  function onStep() {
    if (dirty || !loaded) {
      if (!loadFromEditor()) return;
    }
    applyResult(Sim.step());
  }

  // Runs to the end, an error or the step limit, then shows the final state.
  function onRun() {
    if (dirty || !loaded) {
      if (!loadFromEditor()) return;
    }
    var results = Sim.run();
    if (results.length === 0) {
      applyState();
      return;
    }
    applyResult(results[results.length - 1]);
  }

  function onReset() {
    Sim.reset();
    applyState();
    dirty = !loaded;
    buildGutter();
    var program = Sim.getProgram();
    setLine(program.length > 0 ? program[0].line : null);
    if (codeInvalid) {
      setError(lastError.line, lastError.message);
      setButtons(false, false, true);
      return;
    }
    setExplanation("Ready", "Press Step to run the first instruction.");
    setButtons(program.length > 0, program.length > 0, true);
  }

  // Any edit means the next Step or Run must reload the program.
  function onInput() {
    buildGutter();
    dirty = true; loaded = false; codeInvalid = false;
    Sim.reset();
    applyState();
    setLine(null);
    setExplanation("Code changed", "Press Step to reload the program and run from the start.");
    setButtons(true, true, true);
  }

  function applyResult(result) {
    applyState();
    if (!result.ok) {
      dirty = false;
      setError(result.error.line, result.error.message);
      setButtons(false, false, true);
      return;
    }
    setExplanation(result.instruction, result.explanation);
    setLine(result.nextLine);
    flashChanges(result.changes);
    dirty = false;
    if (result.finished) {
      els.explanationText.textContent += " Program finished.";
      setButtons(false, false, true);
      return;
    }
    setButtons(true, true, true);
  }

  function onKeyDown(event) {
    if (event.key !== " " && event.key !== "Enter") return;
    var tag = document.activeElement.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "INPUT") return;
    if (els.btnStep.disabled) return;
    event.preventDefault();
    onStep();
  }

  function populateExamples() {
    els.exampleSelect.innerHTML = "";
    Examples.programs.forEach(function (example, index) {
      var option = document.createElement("option");
      option.value = String(index);
      option.textContent = example.name;
      els.exampleSelect.appendChild(option);
    });
    els.exampleSelect.disabled = false;
  }

  function loadExample(index) {
    els.source.value = Examples.get(index).source;
    els.exampleSelect.value = String(index);
    els.source.scrollTop = 0;
    buildGutter();
    loadFromEditor();
  }

  function wireEvents() {
    els.btnStep.addEventListener("click", onStep);
    els.btnRun.addEventListener("click", onRun);
    els.btnReset.addEventListener("click", onReset);
    els.source.addEventListener("input", onInput);
    els.source.addEventListener("scroll", function () { els.gutter.scrollTop = els.source.scrollTop; });
    els.exampleSelect.addEventListener("change", function () {
      loadExample(Number(els.exampleSelect.value));
    });
    document.addEventListener("keydown", onKeyDown);
  }

  function init() {
    cacheElements();
    buildRegisters();
    buildFlags();
    populateExamples();
    wireEvents();
    loadExample(0);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
