// create a signalling server with express and socket.io to help peers connect with each other

const express = require('express')
const http = require('http')
const socketIo = require('socket.io')
const cors = require('cors')
const app = express()
const httpServer = http.createServer(app)

app.use(cors())
const io = socketIo(httpServer, {
    cors: {
        origin: '*',
    }
})

// establish socket connection
io.on('connection', (socket) => {
    console.log('New client connected: ', socket.id)

    // give offer to other peer
    socket.on('offer', (data) => {
        socket.broadcast.emit('offer', data)
    })
    // give answer to other peer
    socket.on('answer', (data) => {
        socket.broadcast.emit('answer', data)
    })

    // give ice-candidate to other peer
    socket.on('ice-candidate', (data) => {
        socket.broadcast.emit('ice-candidate', data)
    })
})

httpServer.listen(5000, () => {
    console.log('Signalling server is running on port 5000')
})
