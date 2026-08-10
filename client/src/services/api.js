import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL}/api`
});

// Function to fetch status of a room via REST
export const fetchRoomStatus = async (roomId) => {
  const response = await api.get(`/rooms/status/${roomId}`);
  return response.data;
};

export default api;