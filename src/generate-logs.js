const fs = require('fs');
const { levels, data_file_path } = require('./config');
const path = require('path');

const writer = fs.createWriteStream(path.join(__dirname, '..', data_file_path));

const messages = [
    'User logged in',
    'Database connection failed',
    'Request timeout',
    'Cache miss',
    'Payment processed'
];

let i = 0;
function write() {
    while (i < 10_000_000) {
        const level = levels[Math.floor(Math.random() * levels.length)];
        const msg = messages[Math.floor(Math.random() * messages.length)];
        const line = `2024-01-01T00:00:00Z [${level}] ${msg}\n`;
        const isBufferFull = !writer.write(line);
        i++;

        if (isBufferFull) {
            writer.once('drain', write);
            return;
        }
    }
    writer.end();
}

writer.on('error', (err) => {
    console.error('Write error:', err);
    process.exit(1);
});
writer.on('finish', () => console.log(`Generated ${i} lines`));

write();