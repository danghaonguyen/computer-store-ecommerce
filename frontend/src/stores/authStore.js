
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set) => ({
            accessToken: null,
            roles: [],
            user: null,
            isAuthenticated: false,

            login: (token, roles, user = null) =>
                set({
                    accessToken: token,
                    roles: roles || [],
                    user: user,
                    isAuthenticated: true,
                }),

            logout: () =>
                set({
                    accessToken: null,
                    roles: [],
                    user: null,
                    isAuthenticated: false,
                }),
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);

// Sync authentication state between browser tabs.
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        if (event.key === 'auth-storage') {
            if (event.newValue) {
                try {
                    const persistedState = JSON.parse(event.newValue);

                    useAuthStore.setState({
                        accessToken: persistedState.state?.accessToken ?? null,
                        roles: persistedState.state?.roles ?? [],
                        user: persistedState.state?.user ?? null,
                        isAuthenticated: Boolean(
                            persistedState.state?.accessToken
                        ),
                    });
                } catch (error) {
                    console.error('Failed to sync authentication state:', error);
                }
            } else {
                useAuthStore.setState({
                    accessToken: null,
                    roles: [],
                    user: null,
                    isAuthenticated: false,
                });
            }
        }
    });
}

export default useAuthStore;
