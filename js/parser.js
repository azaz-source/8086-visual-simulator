// A1 Engine: turns source text into an instruction list and a label map.
// Output shape is defined in 4_ARCHITECTURE.md section 4.

var Parser = (function () {
  "use strict";

  var TWO_OPERAND = ["MOV", "ADD", "SUB", "CMP", "AND", "OR", "XOR"];
  var ONE_OPERAND = ["INC", "DEC"];
  var JUMPS = ["JMP", "JE", "JNE", "LOOP"];
  var KNOWN = TWO_OPERAND.concat(ONE_OPERAND, JUMPS);
  var MAX_VALUE = { 8: 255, 16: 65535 };
  var MIN_VALUE = { 8: -128, 16: -32768 };
  var MEMORY_MESSAGE = "Memory operands like [BX] are not supported yet. Use a register (AX, BX, CX or DX).";

  // Parses a whole program; returns either a program or a list of line errors.
  function parse(text) {
    var lines = String(text === undefined || text === null ? "" : text).split(/\r?\n/);
    var program = [];
    var labels = Object.create(null);
    var errors = [];
    for (var i = 0; i < lines.length; i++) {
      readLine(lines[i], i + 1, program, labels, errors);
    }
    checkLabels(program, labels, errors);
    if (errors.length > 0) {
      errors.sort(function (a, b) { return a.line - b.line; });
      return { ok: false, errors: errors };
    }
    return { ok: true, program: program, labels: labels };
  }

  // Handles one source line: comment, optional label, then an instruction.
  function readLine(raw, lineNo, program, labels, errors) {
    var body = stripComment(raw);
    if (body === "") return;
    var labelled = takeLabel(body);
    if (labelled.error) { errors.push(errorAt(lineNo, labelled.error)); return; }
    if (labelled.label !== null) {
      if (labels[labelled.label] !== undefined) {
        errors.push(errorAt(lineNo, 'Label "' + labelled.label + '" is defined twice.'));
        return;
      }
      labels[labelled.label] = program.length;
    }
    if (labelled.rest === "") return;
    var parsed = parseLine(labelled.rest, lineNo);
    if (parsed.error) { errors.push(errorAt(lineNo, parsed.error)); return; }
    program.push(parsed.instruction);
  }

  // Removes a ; comment and surrounding spaces.
  function stripComment(line) {
    var cut = line.indexOf(";");
    return (cut === -1 ? line : line.slice(0, cut)).trim();
  }

  // Splits "again: MOV AX, 5" into label "again" and rest "MOV AX, 5".
  function takeLabel(body) {
    var match = body.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (match) return { label: match[1].toLowerCase(), rest: match[2].trim() };
    var colon = body.indexOf(":");
    if (colon !== -1 && (body.indexOf(" ") === -1 || colon < body.indexOf(" "))) {
      return { error: 'Labels must start with a letter or underscore, like "again:".' };
    }
    return { label: null, rest: body };
  }

  // Chooses the parser for the instruction's operand pattern.
  function parseLine(body, lineNo) {
    var match = body.match(/^([A-Za-z]+)\s*(.*)$/);
    if (!match) return { error: "I could not read this line. Use one instruction per line, like MOV AX, 5." };
    var op = match[1].toUpperCase();
    var rest = match[2].trim();
    if (KNOWN.indexOf(op) === -1) return { error: unknownInstruction(match[1]) };
    var pieces = rest === "" ? [] : rest.split(",");
    if (TWO_OPERAND.indexOf(op) !== -1) return parseTwo(op, pieces, body, lineNo);
    if (ONE_OPERAND.indexOf(op) !== -1) return parseOne(op, pieces, body, lineNo);
    return parseJump(op, pieces, body, lineNo);
  }

  // MOV, ADD, SUB, CMP, AND, OR, XOR: destination register plus register or value.
  function parseTwo(op, pieces, body, lineNo) {
    if (pieces.length !== 2 || pieces[0].trim() === "" || pieces[1].trim() === "") {
      return { error: op + " needs two operands, like " + op + " AX, BX." };
    }
    var dest = parseRegister(pieces[0].trim());
    if (!dest.ok) return { error: dest.message };
    var src = parseSource(pieces[1].trim());
    if (!src.ok) return { error: src.message };
    var width = Cpu.regBits(dest.name);
    var mismatch = sizeMismatch(dest.name, src);
    if (mismatch) return { error: mismatch };
    var range = rangeProblem(src, dest.name, width);
    if (range) return { error: range };
    var value = src.kind === "reg" ? src.name : src.value & Cpu.maskOf(width);
    return { instruction: { op: op, dest: dest.name, src: value, srcType: src.kind, line: lineNo, text: body } };
  }

  // INC, DEC: one register operand.
  function parseOne(op, pieces, body, lineNo) {
    if (pieces.length !== 1 || pieces[0].trim() === "") {
      return { error: op + " needs one operand, like " + op + " AX." };
    }
    var dest = parseRegister(pieces[0].trim());
    if (!dest.ok) return { error: dest.message };
    return { instruction: { op: op, dest: dest.name, src: null, srcType: null, line: lineNo, text: body } };
  }

  // JMP, JE, JNE, LOOP: one label target.
  function parseJump(op, pieces, body, lineNo) {
    if (pieces.length !== 1 || pieces[0].trim() === "") {
      return { error: op + " needs a label, like " + op + " again." };
    }
    var target = pieces[0].trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(target)) {
      return { error: '"' + target + '" is not a label. Labels are names like "again".' };
    }
    return { instruction: { op: op, target: target.toLowerCase(), line: lineNo, text: body } };
  }

  // Reads a destination register; memory operands get their own teaching error.
  function parseRegister(token) {
    if (token.indexOf("[") !== -1 || token.indexOf("]") !== -1) {
      return { ok: false, message: MEMORY_MESSAGE };
    }
    var name = token.toUpperCase();
    if (Cpu.isRegister(name)) return { ok: true, name: name };
    return { ok: false, message: '"' + token + '" is not a register. Try AX, BX, CX or DX.' };
  }

  // Reads a source operand: a register or an immediate number.
  function parseSource(token) {
    if (token.indexOf("[") !== -1 || token.indexOf("]") !== -1) {
      return { ok: false, message: MEMORY_MESSAGE };
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
      var name = token.toUpperCase();
      if (Cpu.isRegister(name)) return { ok: true, kind: "reg", name: name };
      return { ok: false, message: '"' + token + '" is not a register. Try AX, BX, CX or DX.' };
    }
    var value = parseNumber(token);
    if (value === null) return { ok: false, message: '"' + token + '" is not a number or a register.' };
    return { ok: true, kind: "imm", value: value };
  }

  // Accepts decimal (10), hex (0Ah, 0x0A) and binary (1010b), with an optional sign.
  function parseNumber(token) {
    var text = token;
    var sign = 1;
    if (text.charAt(0) === "-") { sign = -1; text = text.slice(1); }
    else if (text.charAt(0) === "+") { text = text.slice(1); }
    var value = null;
    if (/^\d+$/.test(text)) value = parseInt(text, 10);
    else if (/^0[xX][0-9a-fA-F]+$/.test(text)) value = parseInt(text.slice(2), 16);
    else if (/^[0-9][0-9a-fA-F]*[hH]$/.test(text)) value = parseInt(text.slice(0, -1), 16);
    else if (/^[01]+[bB]$/.test(text)) value = parseInt(text.slice(0, -1), 2);
    if (value === null || isNaN(value)) return null;
    return sign * value;
  }

  // Two register operands must have the same width.
  function sizeMismatch(destName, src) {
    if (src.kind !== "reg") return null;
    var destBits = Cpu.regBits(destName);
    var srcBits = Cpu.regBits(src.name);
    if (destBits === srcBits) return null;
    return destName + " is " + destBits + "-bit but " + src.name + " is " + srcBits +
      "-bit. Both must be the same size.";
  }

  // An immediate must fit in the destination register's width.
  function rangeProblem(src, destName, width) {
    if (src.kind !== "imm") return null;
    if (src.value > MAX_VALUE[width]) return tooBig(src.value, destName, width);
    if (src.value < MIN_VALUE[width]) return tooSmall(src.value, destName, width);
    return null;
  }

  // Explains a value that is too large, with an AX hint for 8-bit destinations.
  function tooBig(value, destName, width) {
    var message = value + " does not fit in " + destName + " (max " + MAX_VALUE[width] + ").";
    if (width === 8) message += " Use " + destName.charAt(0) + "X instead.";
    return message;
  }

  // Explains a value below the signed minimum.
  function tooSmall(value, destName, width) {
    return value + " does not fit in " + destName + " (min " + MIN_VALUE[width] + ").";
  }

  // Jump targets are resolved after the whole file is read, so forward jumps work.
  function checkLabels(program, labels, errors) {
    program.forEach(function (instruction) {
      if (instruction.target === undefined) return;
      if (labels[instruction.target] === undefined) {
        errors.push(errorAt(instruction.line, 'Label "' + instruction.target + '" was never defined.'));
      }
    });
  }

  // Builds the unknown-instruction message and adds a hint when one is close.
  function unknownInstruction(word) {
    var hint = suggest(word.toUpperCase());
    var message = '"' + word + '" is not an instruction I know.';
    if (hint !== null) message += " Did you mean " + hint + "?";
    return message;
  }

  // Finds a known instruction one edit away, so the hint stays explainable.
  function suggest(word) {
    var best = null;
    var bestDistance = 2;
    KNOWN.forEach(function (name) {
      var distance = editDistance(word, name);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = name;
      }
    });
    return bestDistance <= 1 ? best : null;
  }

  // Classic Levenshtein distance: insertions, deletions and substitutions.
  function editDistance(a, b) {
    var previous = [];
    var current;
    var i;
    var j;
    for (j = 0; j <= b.length; j++) previous[j] = j;
    for (i = 1; i <= a.length; i++) {
      current = [i];
      for (j = 1; j <= b.length; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
      }
      previous = current;
    }
    return previous[b.length];
  }

  // One error object with the source line, used everywhere.
  function errorAt(line, message) {
    return { line: line, message: message };
  }

  return { parse: parse };
})();
