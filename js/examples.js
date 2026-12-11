// A4 Content: the ready-made example programs.
// Names match the header dropdown in index.html.

var Examples = (function () {
  "use strict";

  var PROGRAMS = [
    {
      name: "Add two numbers",
      source: [
        "; Add two numbers",
        "MOV AX, 5",
        "MOV BX, 3",
        "ADD AX, BX"
      ].join("\n")
    },
    {
      name: "Compare values",
      source: [
        "; Compare two equal values and jump accordingly",
        "MOV AX, 5",
        "MOV BX, 5",
        "CMP AX, BX",
        "JE equal",
        "MOV AX, 0",
        "JMP done",
        "equal:",
        "MOV AX, 1",
        "done:"
      ].join("\n")
    },
    {
      name: "Countdown loop",
      source: [
        "; Count down from 5, adding 1 to AX each time",
        "MOV CX, 5",
        "MOV AX, 0",
        "again:",
        "INC AX",
        "LOOP again"
      ].join("\n")
    },
    {
      name: "Sum 1 to 5",
      source: [
        "; Add 1 + 2 + 3 + 4 + 5 into AX",
        "MOV AX, 0",
        "MOV CX, 5",
        "MOV BX, 1",
        "addLoop:",
        "ADD AX, BX",
        "INC BX",
        "LOOP addLoop"
      ].join("\n")
    }
  ];

  // Returns an example by index, defaulting to the first for safety.
  function get(index) {
    return PROGRAMS[index] === undefined ? PROGRAMS[0] : PROGRAMS[index];
  }

  return { programs: PROGRAMS, get: get };
})();
