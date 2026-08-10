import { roomModel } from '../model/RoomModel.js';

export const getRoomStatus = (req, res) => {
  const { roomId } = req.params;
  const users = roomModel.getRoomUsers(roomId);
  
  res.json({
    roomId,
    userCount: users.length,
    users
  });
};