const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// POST /api/execute
app.post('/api/execute', (req, res) => {
  const { language, code, stdin = '' } = req.body;

  if (!language || !code) {
    return res.status(400).json({ error: 'language and code are required' });
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'editor-'));
  const stdinFile = path.join(tmpDir, 'stdin.txt');
  fs.writeFileSync(stdinFile, stdin);

  let command = '';

  if (language === 'python') {
    const filePath = path.join(tmpDir, 'code.py');
    fs.writeFileSync(filePath, code);
    command = `python "${filePath}" < "${stdinFile}"`;
    runCommand(command, tmpDir, res);

  } else if (language === 'javascript') {
    const filePath = path.join(tmpDir, 'code.js');
    fs.writeFileSync(filePath, code);
    command = `node "${filePath}" < "${stdinFile}"`;
    runCommand(command, tmpDir, res);

  } else if (language === 'java') {
    // Java: filename must match public class name
    const filePath = path.join(tmpDir, 'Main.java');
    fs.writeFileSync(filePath, code);
    // Step 1: compile, Step 2: run
    exec(`javac "${filePath}"`, { timeout: 15000 }, (compileErr, _, compileStderr) => {
      if (compileErr) {
        try { fs.rmSync(tmpDir, { recursive: true }); } catch (_) {}
        return res.json({
          success: false,
          output: `❌ Compilation Error:\n${compileStderr || compileErr.message}`
        });
      }
      // Run compiled class
      const runCmd = `java -cp "${tmpDir}" Main < "${stdinFile}"`;
      runCommand(runCmd, tmpDir, res);
    });

  } else if (language === 'cpp') {
    const filePath = path.join(tmpDir, 'code.cpp');
    const outFile = path.join(tmpDir, 'code.exe');
    fs.writeFileSync(filePath, code);
    // Step 1: compile, Step 2: run
    exec(`g++ "${filePath}" -o "${outFile}"`, { timeout: 15000 }, (compileErr, _, compileStderr) => {
      if (compileErr) {
        try { fs.rmSync(tmpDir, { recursive: true }); } catch (_) {}
        return res.json({
          success: false,
          output: `❌ Compilation Error:\n${compileStderr || compileErr.message}`
        });
      }
      // Run compiled binary
      const runCmd = `"${outFile}" < "${stdinFile}"`;
      runCommand(runCmd, tmpDir, res);
    });

  } else {
    return res.status(400).json({ error: `Unsupported language: ${language}` });
  }
});

// Helper: run a command and send response
function runCommand(command, tmpDir, res) {
  const startTime = Date.now();

  exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

    try { fs.rmSync(tmpDir, { recursive: true }); } catch (_) {}

    let output = '';
    if (stdout) output += stdout;
    if (stderr) output += `\n[stderr]\n${stderr}`;
    if (!output.trim()) output = '(no output)';

    return res.json({
      success: true,
      output: output,
      raw: {
        stdout,
        stderr,
        time: elapsed,
        status: error ? 'Runtime Error' : 'Accepted'
      }
    });
  });
}

app.listen(PORT, () => {
  console.log(`\n✅ Code Editor server running at http://localhost:${PORT}`);
  console.log(`   Python     → ✅ Python 3.14.5`);
  console.log(`   JavaScript → ✅ Node.js`);
  console.log(`   Java       → ✅ javac 26.0.1`);
  console.log(`   C++        → ✅ g++ 15.2.0\n`);
});