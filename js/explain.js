// A4 Content: builds the plain-English explanation for each step.
// Wording follows the templates in 5_DESIGN.md section 7.

var Explain = (function () {
  "use strict";

  var EXPLAINERS = {
    MOV: movedText,
    ADD: addedText,
    SUB: subtractedText,
    CMP: comparedText,
    INC: incrementedText,
    DEC: decrementedText,
    AND: logicText,
    OR: logicText,
    XOR: logicText,
    JMP: jumpedText,
    JE: jumpIfZeroText,
    JNE: jumpIfNotZeroText,
    LOOP: loopText
  };

  // One sentence about the operation, plus a sentence for each flag that changed.
  function explain(instruction, before, after) {
    var explainer = EXPLAINERS[instruction.op];
    var sentence = explainer === undefined ? "" : explainer(instruction, before, after);
    var flags = flagSentence(instruction, before, after);
    return flags === "" ? sentence : sentence + " " + flags;
  }

  // MOV: shows the copied value so the student can compare it with the source.
  function movedText(instruction, before, after) {
    return "Copied " + sourceText(instruction, before) + " into " + instruction.dest +
      ". " + instruction.dest + " is now " + Cpu.readReg(after, instruction.dest) + ".";
  }

  // ADD: reports the stored result; explain() adds the changed flags.
  function addedText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var now = Cpu.readReg(after, instruction.dest);
    return "Added " + sourceText(instruction, before) + " to " + instruction.dest +
      " (" + old + "). Result " + now + " stored in " + instruction.dest + ".";
  }

  // SUB: reports the stored difference.
  function subtractedText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var now = Cpu.readReg(after, instruction.dest);
    return "Subtracted " + sourceText(instruction, before) + " from " + instruction.dest +
      " (" + old + "). Result " + now + " stored in " + instruction.dest + ".";
  }

  // CMP: the result is thrown away, so it names equality in plain words.
  function comparedText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var relation = after.flags.ZF === 1 ? "They are equal, so ZF = 1." : "They are not equal, so ZF = 0.";
    return "Compared " + instruction.dest + " (" + old + ") with " + sourceText(instruction, before) +
      " by subtracting. Result thrown away; only flags change. " + relation;
  }

  // INC: reports the new value after adding one.
  function incrementedText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var now = Cpu.readReg(after, instruction.dest);
    return "Increased " + instruction.dest + " by 1. " + instruction.dest + " went from " + old + " to " + now + ".";
  }

  // DEC: reports the new value after subtracting one.
  function decrementedText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var now = Cpu.readReg(after, instruction.dest);
    return "Decreased " + instruction.dest + " by 1. " + instruction.dest + " went from " + old + " to " + now + ".";
  }

  // AND, OR and XOR share one sentence because only the verb changes.
  function logicText(instruction, before, after) {
    var old = Cpu.readReg(before, instruction.dest);
    var now = Cpu.readReg(after, instruction.dest);
    return "Applied " + instruction.op + " to " + instruction.dest + " (" + old + ") and " +
      sourceText(instruction, before) + ". Result " + now + " stored in " + instruction.dest + ".";
  }

  // JMP: there is no condition to explain.
  function jumpedText(instruction) {
    return 'Jumped to "' + instruction.target + '".';
  }

  // JE: explains why the jump was or was not taken.
  function jumpIfZeroText(instruction, before, after) {
    if (after.flags.ZF === 1) return 'ZF is 1, so the jump to "' + instruction.target + '" was taken.';
    return "ZF is 0, so the jump was not taken.";
  }

  // JNE: explains the opposite zero-flag condition.
  function jumpIfNotZeroText(instruction, before, after) {
    if (after.flags.ZF === 0) return 'ZF is 0, so the jump to "' + instruction.target + '" was taken.';
    return "ZF is 1, so the jump was not taken.";
  }

  // LOOP: the new CX value decides whether the jump happens.
  function loopText(instruction, before, after) {
    var cx = Cpu.readReg(after, "CX");
    if (cx !== 0) return "CX decreased to " + cx + '. It is not zero, so jumped to "' + instruction.target + '".';
    return "CX reached 0, so the loop ends.";
  }

  // "BX (3)" for a register, plain "3" for an immediate.
  function sourceText(instruction, before) {
    if (instruction.srcType !== "reg") return String(instruction.src);
    return instruction.src + " (" + Cpu.readReg(before, instruction.src) + ")";
  }

  // Only flags that actually changed are worth a sentence, to keep it readable.
  function flagSentence(instruction, before, after) {
    var parts = [];
    Cpu.FLAG_NAMES.forEach(function (name) {
      if (before.flags[name] === after.flags[name]) return;
      if (instruction.op === "CMP" && name === "ZF") return;
      parts.push(flagClause(name, instruction, after.flags[name]));
    });
    return parts.join(" ");
  }

  // Picks the wording for one changed flag.
  function flagClause(name, instruction, value) {
    var width = Cpu.regBits(instruction.dest);
    if (name === "ZF") {
      return value === 1 ? "Zero flag = 1 because the result is 0."
        : "Zero flag = 0 because the result is not 0.";
    }
    if (name === "SF") {
      return "Sign flag = " + value + (value === 1
        ? " because the top bit of the result is 1 (it looks negative)."
        : " because the top bit of the result is 0 (it looks positive).");
    }
    if (name === "CF") return carryClause(instruction, value, width);
    return "Overflow flag = " + value + " because the signed result " +
      (value === 1 ? "does not fit" : "fits") + " in " + width + " bits.";
  }

  // ADD carries out of the top bit; SUB borrows instead.
  function carryClause(instruction, value, width) {
    if (instruction.op === "ADD") {
      return "Carry flag = " + value + " because the result " +
        (value === 1 ? "did not fit" : "fit") + " in " + width + " bits.";
    }
    return "Carry flag = " + value + (value === 1
      ? " because the first value was smaller (a borrow was needed)."
      : " because no borrow was needed.");
  }

  return { explain: explain };
})();
