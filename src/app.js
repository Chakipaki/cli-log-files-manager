const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream');
const { levels, data_file_path, data_output_file_path } = require('./config');
const { LogFilter } = require('./streams/LogFilter');

const USAGE = 'Usage: node app.js <type> <level>(optional)\ntype: last-{count} | first-{count} | all\nlevel: INFO | WARN | ERROR | all';

const rootPath = path.join(__dirname, '..');

// The first argument is type filter: 'last-{count}' or 'first-{count}' or 'all';
// The second argument is optional('all') for a level filter: level or 'all';
const [,, type, level] = process.argv;

if (!type) {
    exitWithError('');
}

let frameCount, dateType = 'all';
if (type.includes('last') || type.includes('first')) {
    const [dType, count] = type.split('-');
    if (Number.isNaN(Number(count))) {
        exitWithError('Wrong type');
    }

    frameCount = Number(count);
    dateType = dType;
} else if (type !== 'all') {
    exitWithError('Wrong type');
}

let validLevel = level ?? 'all';
if (!levels.concat(['all']).includes(validLevel)) {
    exitWithError('Wrong level');
}

const logsFilePath = path.join(rootPath, data_file_path);
const reader = fs.createReadStream(logsFilePath, { highWaterMark: 64 * 1024 });

const filter = new LogFilter(validLevel, dateType, frameCount);
const writer = fs.createWriteStream(path.join(rootPath, data_output_file_path));

pipeline(reader, filter, writer, (err) => {
    if (err) {
        console.error('Pipeline failed:', err);
        process.exit(1);
    }
    console.log('Memory:', process.memoryUsage());
    console.log('Done, check data/output.log');
});

function exitWithError(msg) {
    msg && console.error(msg);
    console.error(USAGE);
    process.exit(1);
}