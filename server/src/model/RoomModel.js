// In-memory room store (can be replaced with Redis or Database in production)
const activeRooms = new Map();

export const roomModel = {
  // Add user to room
  addUserToRoom: (roomId, socketId) => {
    if (!activeRooms.has(roomId)) {
      activeRooms.set(roomId, new Set());
    }
    activeRooms.get(roomId).add(socketId);
  },

  // Remove user from room
  removeUserFromRoom: (roomId, socketId) => {
    if (activeRooms.has(roomId)) {
      activeRooms.get(roomId).delete(socketId);
      if (activeRooms.get(roomId).size === 0) {
        activeRooms.delete(roomId);
      }
    }
  },

  // Get users in room
  getRoomUsers: (roomId) => {
    return Array.from(activeRooms.get(roomId) || []);
  }
};