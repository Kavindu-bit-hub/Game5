import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: (userData, token) => {
        set({ user: userData, token, isAuthenticated: true });
        localStorage.setItem('token', token);
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('token');
      },
      
      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } });
      },
      
      initializeAuth: () => {
        const token = localStorage.getItem('token');
        if (token) {
          // Verify token validity here if needed
          set({ token, isAuthenticated: true });
        }
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);

export default useAuthStore;