// A2 UI: screen rendering and button handlers.

var UI = (function () {
  "use strict";

  var REGS16 = ["AX", "BX", "CX", "DX"];
  var FLAGS = ["ZF", "CF", "SF", "OF"];
  var lineHeight = 24;
  var padTop = 12;
  var currentLine = null;
  var els = {};

  function byId(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    els.source = byId("source");
    els.gutter = byId("gutter");
    els.lineHighlight = byId("line-highlight");
    els.registerGrid = byId("register-grid");
    els.flagRow = byId("flag-row");
    els.explanationPanel = byId("explanation-panel");
    els.explanationOp = byId("explanation-op");
    els.explanationText = byId("explanation-text");
    els.stepCount = byId("step-count");
  }

  function hex(value, digits) {
    var text = (value >>> 0).toString(16).toUpperCase();
    while (text.length < digits) text = "0" + text;
    return text.slice(-digits);
  }

  // Builds the four register rows once; renderRegisters only updates numbers.
  function buildRegisters() {
    REGS16.forEach(function (name) {
      var half = name.charAt(0);
      var row = document.createElement("div");
      row.className = "register-row";
      row.innerHTML =
        '<span class="reg-name">' + name + "</span>" +
        '<span class="reg-value" data-reg="' + name + '">0000</span>' +
        '<span class="reg-halves">' +
          "<span>" + half + 'H <b data-reg="' + half + 'H">00</b></span>' +
          "<span>" + half + 'L <b data-reg="' + half + 'L">00</b></span>' +
        "</span>";
      els.registerGrid.appendChild(row);
    });
  }

  // Builds the four flag boxes once; renderFlags only updates on/off and text.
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
    if (el !== null) el.textContent = text;
  }

  // 16-bit values are the truth; the 8-bit halves are views of the same number.
  function renderRegisters(state) {
    REGS16.forEach(function (name) {
      var value = state.regs[name] & 0xFFFF;
      var half = name.charAt(0);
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

  function setError(line, message) {
    els.explanationPanel.classList.add("error");
    els.explanationOp.textContent = line === null ? "Error" : "Line " + line;
    els.explanationText.textContent = message;
  }

  function setStepCount(count) {
    els.stepCount.textContent = String(count);
  }

  // Highlights the next line to run; null hides the marker when finished.
  function setLine(line) {
    currentLine = line;
    var rows = els.gutter.children;
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle("current", i + 1 === line);
    }
    if (line === null) {
      els.lineHighlight.style.display = "none";
      return;
    }
    els.lineHighlight.style.display = "block";
    els.lineHighlight.style.top = (padTop + (line - 1) * lineHeight) + "px";
  }

  // Rebuilds the gutter after the text changes, then restores the marker.
  function buildGutter() {
    var count = els.source.value.split("\n").length;
    var html = "";
    for (var i = 1; i <= count; i++) {
      html += '<div class="gutter-line">' + i + "</div>";
    }
    els.gutter.innerHTML = html;
    els.gutter.scrollTop = els.source.scrollTop;
    setLine(currentLine);
  }

  // Reads the real text metrics so the highlight lines up with the textarea.
  function syncMetrics() {
    var style = window.getComputedStyle(els.source);
    var computedHeight = parseFloat(style.lineHeight);
    var computedPad = parseFloat(style.paddingTop);
    if (!isNaN(computedHeight)) lineHeight = computedHeight;
    if (!isNaN(computedPad)) padTop = computedPad;
  }

  function init() {
    cacheElements();
    buildRegisters();
    buildFlags();
    syncMetrics();
    var fakeState = { regs: { AX: 5, BX: 3, CX: 0, DX: 0 }, flags: { ZF: 0, CF: 0, SF: 0, OF: 0 } };
    renderRegisters(fakeState);
    renderFlags(fakeState);
    buildGutter();
    setLine(3);
    setExplanation("MOV BX, 3", "Copied 3 into BX. BX is now 3.");
    setStepCount(2);

    els.source.addEventListener("input", buildGutter);
    els.source.addEventListener("scroll", function () {
      els.gutter.scrollTop = els.source.scrollTop;
    });
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    renderRegisters: renderRegisters,
    renderFlags: renderFlags,
    setLine: setLine,
    setExplanation: setExplanation,
    setError: setError,
    setStepCount: setStepCount
  };
})();
