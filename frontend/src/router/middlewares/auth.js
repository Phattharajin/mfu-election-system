import store from '@/store/store';

export default (to, from, next) => {
    const isAuthenticated = store.getters['auth/isAuthen'];

    if (isAuthenticated) {
        next(); // allow navigation
    } else {
        next({ name: 'Login' }); // redirect to login page
    }
};
