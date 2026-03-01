const { Transform } = require('stream');

class LogFilter extends Transform {
    buffer = '';
    level = 'all'
    type = 'all';
    count = 0;

    _done = false;
    lineCount = 0;
    rollingBuffer = []

    constructor(level, type, count) {
        super();

        this.level = level;
        this.type = type;
        this.count = count;
    }

    _transform(chunk, encoding, callback) {
        this.buffer += chunk.toString();
        const lines = this.buffer.split('\n');
        this.buffer = lines.pop() ?? '';

        for (const line of lines) {
            if (this.done) break; // skip remaining lines

            if (this.level === 'all' || line.includes(`[${this.level}]`)) {
                if (this.type === 'first') {
                    this.push(line + '\n');
                    this.lineCount++;
                    if (this.lineCount === this.count) {
                        this.done = true;
                        break; // stop processing this chunk
                    }
                } else if (this.type === 'last') {
                    this.rollingBuffer.push(line);
                    if (this.rollingBuffer.length > this.count) {
                        this.rollingBuffer.shift();
                    }
                } else {
                    this.push(line + '\n');
                }
            }
        }

        callback(); // always called now, no destroy()
    }

    _flush(callback) {
        if (this.type === 'last') {
            if (this.buffer.trim()) {
                const line = this.buffer;
                if (this.level === 'all' || line.includes(`[${this.level}]`)) {
                    this.rollingBuffer.push(line);

                    if (this.rollingBuffer.length > this.count) {
                        this.rollingBuffer.shift();
                    }
                }
            }

            for (const line of this.rollingBuffer) {
                this.push(line + '\n');
            }
        } else if (this.buffer.trim()) {
            if (this.level === 'all' || this.buffer.includes(`[${this.level}]`)) {
                this.push(this.buffer + '\n');
            }
        }
        callback();
    }
}

module.exports = { LogFilter };