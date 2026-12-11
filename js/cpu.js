// A1 Engine: registers, flags and the program counter (CPU state).
// Register names and widths live here so the parser and executor share one truth.

var Cpu = (function () {
  "use strict";

  var REG_BITS = {
    AX: 16, BX: 16, CX: 16, DX: 16,
    AH: 8, AL: 8, BH: 8, BL: 8, CH: 8, CL: 8, DH: 8, DL: 8
  };
  var REGS16 = ["AX", "BX", "CX", "DX"];
  var FLAG_NAMES = ["ZF", "CF", "SF", "OF"];

  // True for the 12 MVP register names (16-bit and their 8-bit halves).
  function isRegister(name) {
    return Object.prototype.hasOwnProperty.call(REG_BITS, name);
  }

  // Width in bits (8 or 16) of a register name.
  function regBits(name) {
    return REG_BITS[name];
  }

  // Mask for an 8- or 16-bit value; the parser and executor both need it.
  function maskOf(width) {
    return width === 8 ? 0xFF : 0xFFFF;
  }

  // A fresh CPU: all registers and flags zero, ready for line 0.
  function createState() {
    return {
      regs: { AX: 0, BX: 0, CX: 0, DX: 0 },
      flags: { ZF: 0, CF: 0, SF: 0, OF: 0 },
      pc: 0,
      steps: 0,
      halted: false
    };
  }

  // Copy used for before/after comparison and for Sim.getState().
  function copyState(state) {
    return {
      regs: { AX: state.regs.AX, BX: state.regs.BX, CX: state.regs.CX, DX: state.regs.DX },
      flags: { ZF: state.flags.ZF, CF: state.flags.CF, SF: state.flags.SF, OF: state.flags.OF },
      pc: state.pc,
      steps: state.steps,
      halted: state.halted
    };
  }

  // AL and AH live inside AX, so an 8-bit name always maps to a 16-bit parent.
  function parentOf(name) {
    return name.charAt(0) + "X";
  }

  // Reads a register by name, returning 8 or 16 unsigned bits as appropriate.
  function readReg(state, name) {
    if (REG_BITS[name] === 16) return state.regs[name] & 0xFFFF;
    var value = state.regs[parentOf(name)] & 0xFFFF;
    return name.charAt(1) === "H" ? (value >> 8) & 0xFF : value & 0xFF;
  }

  // Writes one register; for a half register only its byte changes.
  function writeReg(state, name, value) {
    if (REG_BITS[name] === 16) {
      state.regs[name] = value & 0xFFFF;
      return;
    }
    var parent = parentOf(name);
    var old = state.regs[parent] & 0xFFFF;
    if (name.charAt(1) === "H") state.regs[parent] = ((value & 0xFF) << 8) | (old & 0xFF);
    else state.regs[parent] = (old & 0xFF00) | (value & 0xFF);
  }

  return {
    REGS16: REGS16,
    FLAG_NAMES: FLAG_NAMES,
    isRegister: isRegister,
    regBits: regBits,
    maskOf: maskOf,
    createState: createState,
    copyState: copyState,
    readReg: readReg,
    writeReg: writeReg
  };
})();
