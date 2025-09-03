    const express = require('express');
    const fs = require('fs');
    const LogFile = './sample.log';
    const { WebSocketServer } = require('ws');
    const { createServer } = require('http');
    const app = express();
    const server = createServer(app);


    app.use(express.json());
    app.use(express.static('public'));

    const wss = new WebSocketServer({server});


    const port = process.env.PORT || 3000;

    function readNLinesFromFile(filePath, n, callback) {
        const stream = fs.createReadStream(filePath, {encoding: 'utf-8'});
        let buffer = ''
        const Lines = []
        stream.on('data', (chunk) => {
            buffer += chunk;
            const parts = buffer.split('\n');
            buffer = parts.pop()
            Lines.push(...parts);
            if (Lines.length > n) {
                Lines.splice(0, Lines.length - n);
            }

        });
        stream.on('end',() =>{
            if (buffer) {
                Lines.push(buffer);
            }
            callback(Lines.join('\n'));
        })

        stream.on('error', (err) => {
            console.error('Error reading file:', err);
            callback('');
        });
        
    }

    wss.on('connection', (ws) => {
        console.log('Client connected');
        readNLinesFromFile(LogFile, 10, (last10Lines) => {
            ws.send(last10Lines);
        });
    });

    let fileSize = fs.statSync(LogFile).size;
    fs.watch(LogFile, (eventType) => {
        if (eventType === 'change') {
            const newSize = fs.statSync(LogFile).size;
            if (newSize > fileSize) {
                const stream = fs.createReadStream(LogFile, {
                    start: fileSize,
                    end: newSize
                });
                let buffer = '';
                stream.on('data', (chunk) => {
                    buffer += chunk;
                    let lines = buffer.split('\n');
                    buffer = lines.pop();
                    lines.forEach((line) => {
                        wss.clients.forEach((client) => {
                            if (client.readyState === 1) {
                                client.send(line);
                            }
                        });
                    });
                });
                stream.on('end', () => {
                    if (buffer) {
                        wss.clients.forEach((client) => {
                            if (client.readyState === 1) {
                                client.send(buffer);
                            }
                        });
                    }
                    fileSize = newSize;
                });
                stream.on('error', (err) => {
                    console.error('Error reading file:', err);
                }
                );
            }
        }
    });



    server.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    })