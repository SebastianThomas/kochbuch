import UserService from '../../UserService';

const state = {
  user: null,
};

const getters = {
  user: (state) => state.user,
  loggedIn: (state) => state.user !== null,
};

const actions = {
  async login({ commit }, { username, password }) {
    commit('setUser', await UserService.login(username, password));
  },
  async logout({ commit }) {
    await UserService.logout();
    commit('setUser', null);
  },
  // The session cookie decides who is logged in, so ask the server.
  async fetchUser({ commit }) {
    commit('setUser', await UserService.getMe());
  },
};

const mutations = {
  setUser: (state, user) => {
    state.user = user;
  },
};

export default {
  state,
  getters,
  actions,
  mutations,
};
