# cli-log-files-manager

A high-performance CLI tool for processing large log files using Node.js streams. Filters, slices, and extracts log entries by level and position without loading the entire file into memory.

Built as part of a Node.js Full Stack learning journey — Week 1 practice project focused on streams, backpressure, and memory efficiency.

## How It Works

Instead of reading the entire file into memory, the tool streams the log file in chunks through a custom Transform stream. Memory usage stays flat (~10MB) regardless of file size — tested on 500MB+ files with 10 million lines.

## Installation

```bash
git clone https://github.com/your-username/cli-log-files-manager
cd cli-log-files-manager
npm install
```

## Generate Test Log File

Before using the tool, generate a test log file:

```bash
npm run generate
```

This creates `data/huge.log` with 10 million lines (~500MB). The file is gitignored.

## Usage

```bash
node src/app.js <type> [level]
```

**type** — what to extract:
- `all` — every line
- `first-{count}` — first N matching lines
- `last-{count}` — last N matching lines

**level** — log level filter (optional, defaults to `all`):
- `INFO`
- `WARN`
- `ERROR`
- `all`

Output is written to `data/output.log`.

## Examples

```bash
# All ERROR lines
node src/app.js all ERROR

# First 500 WARN lines
node src/app.js first-500 WARN

# Last 100 ERROR lines
node src/app.js last-100 ERROR

# Every line regardless of level
node src/app.js all
```

## npm Scripts

```bash
npm run generate   # generate data/huge.log (10M lines)
npm start          # alias for node src/app.js
```

## Memory Efficiency

| Command | Lines Processed | heapUsed |
|---|---|---|
| `all WARN` | 3,334,851 | ~10MB |
| `first-500 WARN` | 10,000,000 | ~5MB |
| `last-100 ERROR` | 10,000,000 | ~17MB |

## Project Structure

```
cli-log-files-manager/
├── src/
│   ├── app.js               ← entry point, CLI arg parsing
│   ├── config.js            ← shared constants and file paths
│   ├── generate-logs.js     ← test log file generator
│   └── streams/
│       └── LogFilter.js     ← custom Transform stream
├── data/
│   └── .gitkeep
├── .gitignore
└── package.json
```

## Key Concepts Applied

- **Node.js Streams** — `fs.createReadStream` with `highWaterMark` for chunk size control
- **Backpressure** — handled automatically via `stream.pipeline`
- **Custom Transform Stream** — line boundary buffering across chunks, rolling buffer for `last-N`
- **Memory efficiency** — flat heap usage on files of any size

## What I Learned

This project is part of a structured 12-week Node.js Full Stack study plan. Week 1 covered the Node.js runtime internals — event loop phases, libuv thread pool, V8 optimization, and streams. This CLI is the practical application of those concepts.