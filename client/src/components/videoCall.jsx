// Import necessary hooks from React for lifecycle management and DOM references
import { useEffect, useRef, useState } from 'react';
// Import the socket client singleton instance
import { socket } from '../services/sockets.js';
// Import Axios API utility to fetch room status from Express backend
import { fetchRoomStatus } from '../services/api.js';

// STUN server configuration for public IP discovery (Step 2 in WebRTC reference lifecycle)
const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' } // Google's free public STUN server
  ]
};

export default function VideoCall() {
  // State for holding user input room ID
  const [roomId, setRoomId] = useState('room-1');
  // State to track if user has joined a call
  const [isJoined, setIsJoined] = useState(false);
  // State to hold information fetched from backend REST API via Axios
  const [roomInfo, setRoomInfo] = useState(null);

  // Ref to hold the DOM node for local <video> element without causing re-renders
  const localVideoRef = useRef(null);
  // Ref to hold the DOM node for remote <video> element
  const remoteVideoRef = useRef(null);

  // Ref to persist the local MediaStream object (camera & mic) across renders
  const localStreamRef = useRef(null);
  // Ref to persist the RTCPeerConnection instance across renders
  const peerConnectionRef = useRef(null);

  // 1. Initialize local camera and microphone media capture on component mount
  useEffect(() => {
    async function initMedia() {
      try {
        // Request access to local camera and microphone streams
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        // Store stream in persistent ref
        localStreamRef.current = stream;
        
        // Attach stream to local HTML video element
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
      }
    }

    initMedia();

    // Cleanup socket connection when component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  // Helper function to instantiate and set up a new RTCPeerConnection instance
  const createPeerConnection = () => {
    // Create new peer connection with public STUN server configuration
    const pc = new RTCPeerConnection(RTC_CONFIG);

    // Add all local video/audio tracks to the peer connection so they can be sent to remote peer
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    // Event handler triggered when remote media stream tracks are received from peer
    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        // Attach remote media stream to remote <video> DOM element
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    // Event handler triggered when local browser finds an ICE candidate (network path)
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // Emit ICE candidate to signaling server to relay to remote peer
        socket.emit('ice-candidate', { roomId, candidate: event.candidate });
      }
    };

    // Store peer connection object in ref
    peerConnectionRef.current = pc;
    return pc;
  };

  // 2. Action triggered when user clicks "Join Room" button
  const handleJoinRoom = async () => {
    if (!roomId.trim()) return;

    // Connect socket to backend if disconnected
    socket.connect();

    // Emit 'join-room' event to backend signaling server
    socket.emit('join-room', { roomId });
    setIsJoined(true);

    // Example Axios API call: Check room user count from Express REST endpoint
    try {
      const status = await fetchRoomStatus(roomId);
      console.log("Room status:", status);
      
      setRoomInfo(status);
    } catch (err) {
      console.error('Failed to fetch room status via Axios:', err);
    }

    // Set up Socket.io event listeners for WebRTC signaling messages

    // Triggered on Peer A when Peer B connects to the room
    socket.on('user-connected', async () => {
      // Create Peer Connection for caller
      const pc = createPeerConnection();
      // Generate WebRTC SDP Offer
      const offer = await pc.createOffer();
      // Set offer as local description
      await pc.setLocalDescription(offer);
      // Send SDP Offer to Peer B via signaling server
      socket.emit('offer', { roomId, offer });
    });

    // Triggered on Peer B when receiving SDP Offer from Peer A
    socket.on('offer', async ({ offer }) => {
      // Create Peer Connection for receiver
      const pc = createPeerConnection();
      // Set received offer as remote description
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      // Generate WebRTC SDP Answer
      const answer = await pc.createAnswer();
      // Set answer as local description
      await pc.setLocalDescription(answer);
      // Send SDP Answer back to Peer A via signaling server
      socket.emit('answer', { roomId, answer });
    });

    // Triggered on Peer A when receiving SDP Answer back from Peer B
    socket.on('answer', async ({ answer }) => {
      // Complete SDP exchange by setting remote description
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    // Triggered when receiving remote ICE candidate from signaling server
    socket.on('ice-candidate', async ({ candidate }) => {
      if (peerConnectionRef.current) {
        try {
          // Add remote candidate to peer connection
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error('Error adding received ICE candidate:', e);
        }
      }
    });
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h2>React WebRTC 1-on-1 Video Call MVP</h2>

      {/* Input control section */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="Enter Room ID"
          disabled={isJoined}
          style={{ padding: '8px', marginRight: '10px' }}
        />
        <button onClick={handleJoinRoom} disabled={isJoined} style={{ padding: '8px 16px' }}>
          {isJoined ? 'In Call' : 'Join Room'}
        </button>
      </div>

      {/* Room Information retrieved via Axios REST call */}
      {roomInfo && (
        <p style={{ fontSize: '14px', color: '#555' }}>
          Room: <strong>{roomInfo.roomId}</strong> | Active Users: <strong>{roomInfo.userCount}</strong>
        </p>
      )}

      {/* Video display grid */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
        <div>
          <h3>Local Video</h3>
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{ width: '380px', height: '280px', backgroundColor: '#111', borderRadius: '8px' }}
          />
        </div>
        <div>
          <h3>Remote Video</h3>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{ width: '380px', height: '280px', backgroundColor: '#111', borderRadius: '8px' }}
          />
        </div>
      </div>
    </div>
  );
}