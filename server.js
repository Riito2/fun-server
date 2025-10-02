const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static('public'));

// Main page
app.get('/', (req,res) => res.sendFile(__dirname + '/public/index.html'));

// Game logic
let players = {};

io.on('connection', socket => {
    console.log("New player connected:", socket.id);
    players[socket.id] = { name: "Player" + Math.floor(Math.random()*1000), points: 0 };
    io.emit('players', players);

    socket.on('addPoint', () => {
        players[socket.id].points += 1;
        io.emit('players', players);
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('players', players);
    });
});

http.listen(PORT, () => console.log(`Server running on port ${PORT}`));
