import { createApp } from 'vue';
import axios from 'axios';

import App from './App.vue';
import router from './router';
import store from './store';

// The session has ended. Stay on the page, so typed text is not lost.
axios.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401) {
    store.commit('setUser', null);
    err.message =
      'Sie sind nicht (mehr) eingeloggt. Loggen Sie sich in einem neuen Tab ein und versuchen Sie es dann hier noch einmal.';
  }
  return Promise.reject(err);
});

createApp(App).use(router).use(store).mount('#app');
