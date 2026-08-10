import { roomModel } from '../model/RoomModel.js';

export const handleSocketEvents = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Handle joining room
    socket.on('join-room', ({ roomId }) => {
      socket.join(roomId);
      roomModel.addUserToRoom(roomId, socket.id);
      
      // Notify other peers in room
      socket.to(roomId).emit('user-connected', { socketId: socket.id });
    });

    // Relay SDP Offer
    socket.on('offer', ({ roomId, offer }) => {
      socket.to(roomId).emit('offer', { offer, senderId: socket.id });
    });

    // Relay SDP Answer
    socket.on('answer', ({ roomId, answer }) => {
      socket.to(roomId).emit('answer', { answer, senderId: socket.id });
    });

    // Relay ICE Candidate
    socket.on('ice-candidate', ({ roomId, candidate }) => {
      socket.to(roomId).emit('ice-candidate', { candidate, senderId: socket.id });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};