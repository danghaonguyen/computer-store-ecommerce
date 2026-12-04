
import { create } from 'zustand';

const useAuthStore = create((set) => ({
  accessToken: null,
  roles: [],
  isAuthenticated: false,

  login: (token, roles) =>
    set({
      accessToken: token,
      roles: roles,
      isAuthenticated: true,
    }),

  logout: () =>
    set({
      accessToken: null,
      roles: [],
      isAuthenticated: false,
    }),
}));

export default useAuthStore;
