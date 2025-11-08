// connect to signalling server

import { io } from 'socket.io-client'
const URL = 'http://localhost:5000'

export const socket = io(URL)

