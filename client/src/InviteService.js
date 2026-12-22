import axios from 'axios';

const url = '/api/invites/';

class InviteService {
  // A code that lets one person register: { code, expiresAt }
  static async createInvite() {
    const { data } = await axios.post(url);
    return data;
  }

  // All users with the id of the user who invited them
  static async getNetwork() {
    const { data } = await axios.get(`${url}network`);
    return data;
  }
}

export default InviteService;
