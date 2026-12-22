<template>
  <div class="container">
    <h3>Account-Einstellungen: Passwort ändern</h3>

    <p class="error" v-if="error">{{ this.error }}</p>

    <table>
      <tr>
        <td>
          <label for="username">Benutzername:</label>
        </td>
        <td>
          <p id="username">{{ user?.username }}</p>
        </td>
      </tr>
      <tr>
        <td>
          <label for="password">Passwort:</label>
        </td>
        <td>
          <input type="password" id="password" placeholder="Passwort" v-model="password1" />
        </td>
      </tr>
      <tr>
        <td>
          <label for="password-control" id="passwordControlLabel">Passwort - Kontrolle:</label>
        </td>
        <td>
          <input type="password" id="password-control" placeholder="Passwort" v-model="password2" />
        </td>
      </tr>
      <tr>
        <td>Bestätigen:</td>
        <td>
          <button @click="updateUser">Passwort ändern</button>
        </td>
      </tr>
    </table>
  </div>
</template>

<script>
import UserService from '../../UserService';

import { mapGetters } from 'vuex';

export default {
  name: 'UpdatePassword',
  data() {
    return {
      password1: '',
      password2: '',
      error: '',
    };
  },
  computed: mapGetters(['user']),
  created() {
    document.addEventListener('keypress', this.keyListener);
  },
  unmounted() {
    document.removeEventListener('keypress', this.keyListener);
  },
  methods: {
    keyListener(event) {
      if (event.which === 13 || event.keyCode === 13) {
        event.preventDefault();
        this.updateUser();
      }
    },

    async updateUser() {
      await UserService.updatePassword(
        this.user?._id,
        this.password1,
        this.password2,
      )
        .then(response => {
          if (response.status - 200 > 100) {
            this.error = `Fehler: \nStatuscode: ${response.status}\nFehler: ${response}`;
          } else {
            this.$router.push({
              name: 'User',
              params: { username: this.user.username },
            });
          }
        })
        .catch(err => {
          console.log(err);
          this.error =
            err.response?.status === 400
              ? 'Die beiden Passwörter müssen gleich sein!'
              : err.message;
        });
    },
  },
};
</script>

<style scoped>
table {
  margin: 0 auto;
}
</style>
