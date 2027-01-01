import { defineStore, acceptHMRUpdate } from 'pinia'
import { useCookies } from '@vueuse/integrations/useCookies';
export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: null,
        permissions: [],
        isLoading: false,
        isAuthenticate: false,
        user: null,
    }),

    getters: {
        currentUser: (state) => state.user,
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
                const { data, error } = await useHttp('/api/user/profile', {method: 'POST'});
                if (error.value) throw error.value
                else {
                    this.user = data;
                    return data;
                }
            } catch (error) {
                useToast().add({title:error?.Message,color:'red'})
            } finally {
                this.isLoading = false;
            }
        },
    }
});

if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
