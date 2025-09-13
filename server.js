const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let latestSensorData = null;

wss.on('connection', (ws) => {
    console.log('✅ Frontend client connected via WebSocket.');
    if (latestSensorData) {
        ws.send(JSON.stringify(latestSensorData));
    }
    ws.on('close', () => console.log('❌ Frontend client disconnected.'));
    ws.on('error', (error) => console.error('WebSocket error:', error));
});

function broadcast(data) {
    console.log('Broadcasting new data to all clients.');
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

app.post('/api/data', (req, res) => {
    const data = req.body;
    console.log('Received data from ESP32:', data);

    if (!data || typeof data.temperature === 'undefined') {
        return res.status(400).json({ status: 'error', message: 'Invalid data format.' });
    }

    latestSensorData = data;
    broadcast(latestSensorData);
    res.status(200).json({ status: 'success', message: 'Data received.' });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
    console.log(`🚀 PlantGuard backend is running on http://localhost:${PORT}`);
    console.log('Listening for ESP32 data at /api/data');
});