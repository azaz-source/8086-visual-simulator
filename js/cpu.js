// A1 Engine: registers, flags and the program counter (CPU state).
// Register names and widths live here so the parser and executor share one truth.

var Cpu = (function () {
  "use strict";

  var REG_BITS = {
    AX: 16, BX: 16, CX: 16, DX: 16,
    AH: 8, AL: 8, BH: 8, BL: 8, CH: 8, CL: 8, DH: 8, DL: 8
  };

  // True for the 12 MVP register names (16-bit and their 8-bit halves).
  function isRegister(name) {
    return Object.prototype.hasOwnProperty.call(REG_BITS, name);
  }

  // Width in bits (8 or 16) of a register name.
  function regBits(name) {
    return REG_BITS[name];
  }

  return { REG_BITS: REG_BITS, isRegister: isRegister, regBits: regBits };
})();
