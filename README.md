# CodeForge — Online Code Editor

A browser-based IDE that lets you write, run, and view output for Python, JavaScript, C++, and Java.


---

## 🖥 Features

| Feature | Details |
|---|---|
| **Languages** | Python, JavaScript, C++, Java |
| **Code Editor** | ACE Editor with syntax highlighting, line numbers, auto-indent |
| **Code Execution** | Judge0 CE API (online) + local Node.js fallback |
| **Standard Input** | Provide stdin for your program |
| **Output Panel** | Shows stdout, stderr, compile errors with color coding |
| **Keyboard Shortcut** | `Ctrl+Enter` (or `Cmd+Enter` on Mac) to run |
| **Resizable panels** | Drag the divider between editor and output |

---

## 🔧 How Code Execution Works

```
User clicks Run
     │
     ▼
POST /api/execute  { language, code, stdin }
     │
     ├─ Tries Judge0 CE Public API (free, rate-limited)
     │       https://judge0-ce.p.rapidapi.com/submissions
     │
     └─ Fallback: Local execution
             Python  → python3 (3.14.5)
             JavaScript → Node.js (built-in)
             C++/Java   → "API unavailable" message
     │
     ▼
Returns { success, output, raw: { stdout, stderr, time, memory, status } }
     │
     ▼
Frontend displays formatted output with execution time and memory
```


---


## 🎯 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Editor | [ACE Editor](https://ace.c9.io/) |
| Backend | Node.js + Express |
| Code Execution | [Judge0 CE API](https://judge0.com/) |

---

