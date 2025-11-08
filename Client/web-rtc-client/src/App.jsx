import { useState } from 'react'
import './App.css'
import { socket } from './socket'
import { useRef } from 'react'
import { useEffect } from 'react'

function App() {
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const peerConnectionRef = useRef(null)

  useEffect(() => {
    // capture camera + mic
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      localVideoRef.current.srcObject = stream

      // create peer connection
      const peer = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' }
        ]
      })
      peerConnectionRef.current = peer

      // send local tracks
      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream)
      })

      // when remote stream arrives
      peer.ontrack = (event) => {
        remoteVideoRef.current.srcObject = event.streams[0]
      }

      // when ice candidate is found send to other peer
      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('ice-candidate', event.candidate)
        }
      }
    })

    // signalling listeners
    socket.on('offer', async (data) => {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data))
      const answer = await peerConnectionRef.current.createAnswer()
      await peerConnectionRef.current.setLocalDescription(answer)
      socket.emit('answer', answer)
    })

    socket.on('answer', async (answer) => {
      const peer = peerConnectionRef.current
      await peer.setRemoteDescription(new RTCSessionDescription(answer))
    })

    socket.on('ice-candidate', async (candidate) => {
      const peer = peerConnectionRef.current
      await peer.addIceCandidate(new RTCIceCandidate(candidate))
    })

  }, [])

  // create offer
  const call = async () => {
    const peer = peerConnectionRef.current
    const offer = await peer.createOffer()
    await peer.setLocalDescription(offer)
    socket.emit('offer', offer)
  }
  return (
    <>
      <div className="p-4 text-center">
        <h1>React WebRTC Demo</h1>
        <div className="flex justify-center gap-4 mt-4">
          <video ref={localVideoRef} autoPlay muted playsInline className="w-1/3 border" />
          <video ref={remoteVideoRef} autoPlay playsInline className="w-1/3 border" />
        </div>
        <button onClick={call} className="mt-4 p-2 bg-blue-500 text-white rounded">
          Start Call
        </button>
      </div>
    </>
  )
}

export default App
