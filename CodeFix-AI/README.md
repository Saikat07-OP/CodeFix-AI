# CodeFix AI

**Detect Errors. Understand Problems. Fix Your Code.**

College project: *Programming Error Detection and Meaningful Correction Suggestions*.

CodeFix AI is a website that checks Python, C, C++ and JavaScript code for common mistakes. It explains each problem in simple English and suggests a corrected version that you can review before applying.

## How to run

1. Unzip `CodeFix-AI.zip`.
2. Open the `CodeFix-AI` folder in VS Code.
3. Open `index.html` in any browser (double-click it, or use the **Live Server** extension in VS Code).

No installation, backend, or API key is needed. Internet is only used to load the Sora and JetBrains Mono fonts. Without internet the site still works with fallback fonts.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure: navigation, hero, analyzer, features, how it works, about, footer |
| `style.css` | Dark theme, layout, animations, responsive design |
| `script.js` | Syntax highlighting, the analyzer rules, and all button behaviour |
| `README.md` | This file |

## Features

- Language selector: Python, C, C++, JavaScript
- Buttons: Analyze Code, Clear Code, Load Example, Copy Code, Copy Corrected Code, Apply to Editor
- Syntax highlighting and line numbers (problem lines are marked red or amber)
- Dashboard with error count, warning count and checks passed, plus a success state
- Each issue shows the line, the problem code, a plain-English explanation, a suggestion and a corrected snippet
- Side-by-side view of original and suggested code
- Example programs (one broken, one correct) for every language

## What it checks

| Language | Checks |
|----------|--------|
| All | Unmatched or unclosed brackets, unclosed strings, `=` instead of `==` in conditions, division by a literal 0 |
| Python | Missing colons, `else if`, Python 2 `print`, indentation problems, possibly undefined names (with "Did you mean?" fixes) |
| C / C++ | Missing semicolons, malformed or missing `#include`, missing `using namespace std;` |
| JavaScript | `==` vs `===`, `var` vs `let`/`const`, possibly undefined names, syntax check with the browser's own parser |

## How it works

1. Strings and comments are blanked out, so words inside text are never mistaken for code.
2. Brackets are matched with a stack.
3. Each line is checked against the rules for the chosen language.
4. Every issue carries a small edit. All edits are combined into the suggested corrected code.

Your code is only read as text. It is **never executed**. For JavaScript, the browser parses the code (using `new Function`) to check syntax, but it does not run it.

## Limitations

This is a rule-based checker, **not a compiler**.

- It can miss real errors and can flag valid code. Warnings are guesses.
- A bracket that closes on the wrong line is not detected if the total count still matches.
- Undefined-name detection works for Python and JavaScript only.
- Always run your code in a real compiler or interpreter.

## Testing done

The analyzer was tested on all 8 built-in examples (broken examples were detected and the suggested fix produced clean code), on edge cases such as indentation errors and valid code with no false alarms, and in a real browser (all buttons, language switching, example loading, copy actions, and the mobile menu).
