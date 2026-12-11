// A1 Engine: runs one instruction and updates the CPU state.
// Flag math follows 2_REQUIREMENTS.md section 3 exactly.

var Executor = (function () {
  "use strict";

  var HANDLERS = {
    MOV: move,
    ADD: add,
    SUB: subtract,
    CMP: compare,
    INC: increment,
    DEC: decrement,
    AND: logic,
    OR: logic,
    XOR: logic,
    JMP: jump,
    JE: jumpIfZero,
    JNE: jumpIfNotZero,
    LOOP: loop
  };

  var BITWISE = {
    AND: function (a, b) { return a & b; },
    OR: function (a, b) { return a | b; },
    XOR: function (a, b) { return a ^ b; }
  };

  // Advances past this instruction unless a jump handler replaces the pc.
  function execute(instruction, cpu) {
    cpu.pc = cpu.pc + 1;
    var outcome = HANDLERS[instruction.op](instruction, cpu);
    return { jumped: Boolean(outcome && outcome.jumped) };
  }

  // MOV copies a register or immediate value into the destination register.
  function move(instruction, cpu) {
    Cpu.writeReg(cpu, instruction.dest, operandValue(instruction, cpu));
  }

  // ADD: result, then ZF/SF and carry/overflow for unsigned and signed sums.
  function add(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var b = operandValue(instruction, cpu);
    var result = (a + b) & Cpu.maskOf(width);
    Cpu.writeReg(cpu, instruction.dest, result);
    setZeroAndSign(cpu, result, signBitOf(width));
    cpu.flags.CF = (a + b) > Cpu.maskOf(width) ? 1 : 0;
    cpu.flags.OF = ((a ^ result) & (b ^ result) & signBitOf(width)) !== 0 ? 1 : 0;
  }

  // SUB: stores the difference and the same flags as CMP.
  function subtract(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var b = operandValue(instruction, cpu);
    var result = (a - b) & Cpu.maskOf(width);
    Cpu.writeReg(cpu, instruction.dest, result);
    setZeroAndSign(cpu, result, signBitOf(width));
    setSubtractFlags(cpu, a, b, result, width);
  }

  // CMP does the subtraction only to set flags; the destination stays unchanged.
  function compare(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var b = operandValue(instruction, cpu);
    var result = (a - b) & Cpu.maskOf(width);
    setZeroAndSign(cpu, result, signBitOf(width));
    setSubtractFlags(cpu, a, b, result, width);
  }

  // INC changes ZF, SF and OF; CF is deliberately left alone (real 8086 rule).
  function increment(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var result = (a + 1) & Cpu.maskOf(width);
    Cpu.writeReg(cpu, instruction.dest, result);
    setZeroAndSign(cpu, result, signBitOf(width));
    cpu.flags.OF = ((a ^ result) & (1 ^ result) & signBitOf(width)) !== 0 ? 1 : 0;
  }

  // DEC also leaves CF untouched; OF only changes at the signed minimum.
  function decrement(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var result = (a - 1) & Cpu.maskOf(width);
    Cpu.writeReg(cpu, instruction.dest, result);
    setZeroAndSign(cpu, result, signBitOf(width));
    cpu.flags.OF = ((a ^ 1) & (a ^ result) & signBitOf(width)) !== 0 ? 1 : 0;
  }

  // AND, OR and XOR set ZF and SF and always clear CF and OF.
  function logic(instruction, cpu) {
    var width = Cpu.regBits(instruction.dest);
    var a = Cpu.readReg(cpu, instruction.dest);
    var b = operandValue(instruction, cpu);
    var result = BITWISE[instruction.op](a, b) & Cpu.maskOf(width);
    Cpu.writeReg(cpu, instruction.dest, result);
    setZeroAndSign(cpu, result, signBitOf(width));
    cpu.flags.CF = 0;
    cpu.flags.OF = 0;
  }

  // JMP always moves the program counter to the label.
  function jump(instruction, cpu) {
    cpu.pc = instruction.targetIndex;
    return { jumped: true };
  }

  // JE jumps only when the zero flag is set by a previous compare.
  function jumpIfZero(instruction, cpu) {
    if (cpu.flags.ZF === 0) return { jumped: false };
    cpu.pc = instruction.targetIndex;
    return { jumped: true };
  }

  // JNE jumps only when the zero flag is clear.
  function jumpIfNotZero(instruction, cpu) {
    if (cpu.flags.ZF === 1) return { jumped: false };
    cpu.pc = instruction.targetIndex;
    return { jumped: true };
  }

  // LOOP counts CX down and jumps while it is not zero; flags are untouched.
  function loop(instruction, cpu) {
    var cx = (Cpu.readReg(cpu, "CX") - 1) & 0xFFFF;
    Cpu.writeReg(cpu, "CX", cx);
    if (cx === 0) return { jumped: false };
    cpu.pc = instruction.targetIndex;
    return { jumped: true };
  }

  // Reads the source operand: a register value or the immediate itself.
  function operandValue(instruction, cpu) {
    return instruction.srcType === "reg" ? Cpu.readReg(cpu, instruction.src) : instruction.src;
  }

  // ZF and SF are the same for every arithmetic and logic result.
  function setZeroAndSign(cpu, result, signBit) {
    cpu.flags.ZF = result === 0 ? 1 : 0;
    cpu.flags.SF = (result & signBit) !== 0 ? 1 : 0;
  }

  // CF is a borrow when unsigned a is smaller; OF needs different input signs.
  function setSubtractFlags(cpu, a, b, result, width) {
    cpu.flags.CF = a < b ? 1 : 0;
    cpu.flags.OF = ((a ^ b) & (a ^ result) & signBitOf(width)) !== 0 ? 1 : 0;
  }

  // The top bit of the width, used by the signed overflow tests.
  function signBitOf(width) {
    return width === 8 ? 0x80 : 0x8000;
  }

  return { execute: execute };
})();
