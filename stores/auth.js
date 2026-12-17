import { defineStore, acceptHMRUpdate } from 'pinia'
import { useCookie } from '#app';
import { useCookies } from '@vueuse/integrations/useCookies';
import { v4 as uuidv4 } from 'uuid'
export const useAuthStore = defineStore('auth', {
    state: () => ({
        _hydrated: false,
        rty_auth_token: null,
        rty_access_token: null,
        rty_refresh_token: null,
        token: null,
        lastRefresh: null,
        permissions: [],
        logoutTimer: null,
        isLoading: false,
        isAuthenticate: false,
        refreshTokenExpiry: null,
        refreshTokenCookie: null,
        user: null,
        isRefreshing: false,
        isAuthenticated: false,
        deviceId: '',
        refreshTokenValue: null 
    }),

    getters: {
        currentUser: (state) => state.user,
        isAuthentication: (state) => {
            return !!useCookie('rty_access_token').value;
            !!state.user && !!state.rty_access_token
        },
        hasPermission: (state) => (permission) => {
            if (state.user?.role === 'admin') return true
            return state.user?.permissions?.includes(permission) || false
        },
    },
    actions: {
        get isAuthenticate() {
            const cookies = useCookies();
            return !!this.token || !!cookies.get('rty_auth_token');
        },
        async getUserProfile() {
            this.isLoading = true;
            try {
                const { data, error } = await useHttp('/api/user/profile', {
                    method: 'POST',
                });

                if (error.value) throw new Error(error.message || 'Failed to fetch profile');
                else {
                    this.user = data;
                    return data;
                }
            } catch (error) {
            } finally {
                this.isLoading = false;
            }
        },

        // Add this method to check multiple permissions
        hasAnyPermission(requiredPermissions) {
            if (!requiredPermissions || requiredPermissions.length === 0) return true;
            return requiredPermissions.some(perm => this.permissions.includes(perm));
        },

        setupTokenRefresh(expiresIn) {
            // Refresh token 5 minutes before expiry
            const refreshTime = (expiresIn - 300) * 1000;

            if (this.logoutTimer) {
                clearTimeout(this.logoutTimer);
            }

            this.logoutTimer = setTimeout(async () => {
                await this.refreshToken();
            }, refreshTime);
        },
    }
});

if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
