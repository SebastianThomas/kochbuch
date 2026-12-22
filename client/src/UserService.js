import axios from 'axios';

const url = '/api/users/';

class UserService {
  // Public data (username, description) of one user
  static async getUserByUsername(username) {
    const { data } = await axios.get(url);
    return data.find((user) => user.username === username);
  }

  // The logged-in user, or null
  static async getMe() {
    try {
      const { data } = await axios.get(`${url}me`);
      return data;
    } catch (err) {
      if (err.response?.status === 401) return null;
      throw err;
    }
  }

  static async login(username, password) {
    const { data } = await axios.post(`${url}login`, { username, password });
    return data;
  }

  static logout() {
    return axios.post(`${url}logout`);
  }

  // Create user
  static insertUser({ username, password1, password2, inviteCode }) {
    return axios.post(url, { username, password1, password2, inviteCode });
  }

  static updatePassword(id, password1, password2) {
    return axios.patch(`${url}${id}/password`, { password1, password2 });
  }

  // Admins only: a one-time code for a user who forgot the password
  static async createReset(id) {
    const { data } = await axios.post(`${url}${id}/reset`);
    return data;
  }

  static async resetPassword(code, password1, password2) {
    const { data } = await axios.post(`${url}reset`, {
      code,
      password1,
      password2,
    });
    return data;
  }

  static deleteUser(id) {
    return axios.delete(`${url}${id}`);
  }

  static updateDescription(id, description) {
    return axios.patch(`${url}${id}/description`, {
      description: description.trim(),
    });
  }

  static addFavorite(id, recipeId) {
    return axios.patch(`${url}favorite/${id}`, { recipeId });
  }

  static removeFavorite(id, recipeId) {
    return axios.patch(`${url}removeFavorite/${id}`, { recipeId });
  }
}

export default UserService;
