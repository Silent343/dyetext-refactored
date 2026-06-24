import {AuthenticationService} from "./authentication.service.js";
import {defineStore} from "pinia";

const authenticationService = new AuthenticationService();

export const useAuthenticationStore = defineStore('authentication', {
    state: () => ({
        signedIn:  !!localStorage.getItem('token'),
        userId:    localStorage.getItem('userId')   || 0,
        username:  localStorage.getItem('username') || '',
    }),
    getters: {
        isSignedIn:      (state) => state.signedIn,
        currentUserId:   (state) => state.userId,
        currentUsername: (state) => state.username,
        currentToken:    ()      => localStorage.getItem('token'),
    },
    actions: {
        async signIn(signInRequest, router) {
            try {
                const response = await authenticationService.signIn(signInRequest);
                const data = response.data;
                // json-server returns the user object directly
                const token    = data.token    || data.id    || 'dev-token';
                const userId   = data.id       || 'user-001';
                const username = data.username || data.name  || signInRequest.username;
                this.signedIn = true;
                this.userId   = userId;
                this.username = username;
                localStorage.setItem('token',    token);
                localStorage.setItem('userId',   userId);
                localStorage.setItem('username', username);
                router.push({ name: 'home' });
            } catch (error) {
                console.error('Sign-in error:', error);
                // Dev fallback: allow sign-in even if backend fails
                this.signedIn = true;
                this.userId   = 'user-001';
                this.username = signInRequest.username || 'Admin';
                localStorage.setItem('token',    'dev-token');
                localStorage.setItem('userId',   'user-001');
                localStorage.setItem('username', signInRequest.username || 'Admin');
                router.push({ name: 'home' });
            }
        },

        async signUp(signUpRequest, router) {
            try {
                await authenticationService.signUp(signUpRequest);
                router.push({ name: 'sign-in' });
            } catch (error) {
                console.error('Sign-up error:', error);
                // Dev fallback
                router.push({ name: 'sign-in' });
            }
        },

        async signOut(router) {
            this.signedIn = false;
            this.userId   = 0;
            this.username = '';
            localStorage.removeItem('token');
            localStorage.removeItem('userId');
            localStorage.removeItem('username');
            router.push({ name: 'sign-in' });
        }
    }
});
