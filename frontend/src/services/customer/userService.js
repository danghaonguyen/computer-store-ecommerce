
import api from '../api';

const userService = {
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export default userService;
