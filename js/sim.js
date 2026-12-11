// A1 Engine: the public Sim API (load, step, run, reset, getState, getProgram).
// The shape of every result is the contract in 4_ARCHITECTURE.md section 5.

var Sim = (function () {
  "use strict";

  var DEFAULT_LIMIT = 1000;
  var cpu = Cpu.createState();
  var program = [];
  var loaded = false;

  // Parses source text, attaches jump targets and resets the CPU.
  function load(sourceText) {
    var result = Parser.parse(sourceText);
    cpu = Cpu.createState();
    program = [];
    loaded = false;
    if (!result.ok) return { ok: false, errors: result.errors };
    program = result.program;
    program.forEach(function (instruction) {
      if (instruction.target !== undefined) instruction.targetIndex = result.labels[instruction.target];
    });
    loaded = true;
    return { ok: true };
  }

  // Restores the starting state but keeps the loaded program.
  function reset() {
    cpu = Cpu.createState();
    return Cpu.copyState(cpu);
  }

  // Runs exactly one instruction and reports what changed.
  function step() {
    if (!loaded) return errorResult("There is no program loaded. Fix the code or choose an example.");
    if (cpu.halted) return errorResult("The program was stopped by the step limit. Press Reset to run it again.");
    if (cpu.pc >= program.length) return errorResult("The program has already finished. Press Reset to run it again.");

    var before = Cpu.copyState(cpu);
    var instruction = program[cpu.pc];
    var outcome = Executor.execute(instruction, cpu);
    cpu.steps = cpu.steps + 1;
    var finished = cpu.pc >= program.length;
    return {
      ok: true,
      line: instruction.line,
      instruction: instruction.text,
      changes: diff(before, cpu),
      jumped: outcome.jumped,
      nextLine: finished ? null : program[cpu.pc].line,
      explanation: Explain.explain(instruction, before, cpu),
      finished: finished,
      error: null
    };
  }

  // Runs until the program ends, an error appears or the step limit is hit.
  function run(maxSteps) {
    var limit = typeof maxSteps === "number" && maxSteps > 0 ? maxSteps : DEFAULT_LIMIT;
    var results = [];
    if (!loaded) {
      results.push(errorResult("There is no program loaded. Fix the code or choose an example."));
      return results;
    }
    if (cpu.halted) {
      results.push(errorResult("The program was stopped by the step limit. Press Reset to run it again."));
      return results;
    }
    for (var i = 0; i < limit; i++) {
      if (cpu.pc >= program.length || cpu.halted) break;
      var result = step();
      results.push(result);
      if (!result.ok) break;
    }
    if (results.length === limit && cpu.pc < program.length) {
      cpu.halted = true;
      results.push(errorResult("Stopped after " + limit + " steps. Your program may be in an infinite loop."));
    }
    return results;
  }

  function getState() {
    return Cpu.copyState(cpu);
  }

  function getProgram() {
    return program.slice();
  }

  // Lists only the registers and flags whose value differs, for highlighting.
  function diff(before, after) {
    var changes = { regs: {}, flags: {} };
    Cpu.REGS16.forEach(function (name) {
      if (before.regs[name] !== after.regs[name]) {
        changes.regs[name] = { from: before.regs[name], to: after.regs[name] };
      }
    });
    Cpu.FLAG_NAMES.forEach(function (name) {
      if (before.flags[name] !== after.flags[name]) {
        changes.flags[name] = { from: before.flags[name], to: after.flags[name] };
      }
    });
    return changes;
  }

  function errorResult(message) {
    return {
      ok: false,
      line: null,
      instruction: null,
      changes: { regs: {}, flags: {} },
      jumped: false,
      nextLine: null,
      explanation: "",
      finished: false,
      error: { line: null, message: message }
    };
  }

  return {
    load: load,
    reset: reset,
    step: step,
    run: run,
    getState: getState,
    getProgram: getProgram
  };
})();
