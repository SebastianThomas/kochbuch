<template>
  <div class="container">
    <div v-if="loggedIn">
      <h3>Logout</h3>

      <p class="error" v-if="error">{{ error }}</p>

      <h4>Hallo {{ user.username }}! Sind Sie sicher, dass Sie sich ausloggen möchten?</h4>

      <button @click="performLogout" class="logout">Logout</button>
    </div>

    <div v-if="!loggedIn">
      <h3>Login</h3>

      <p class="error" v-if="error">{{ this.error }}</p>

      <table>
        <tr>
          <td>
            <label for="username">Benutzername:</label>
          </td>
          <td>
            <input type="text" id="username" placeholder="Benutzername" v-model="typedUsername" />
          </td>
        </tr>
        <tr>
          <td>
            <label for="password">Passwort:</label>
          </td>
          <td>
            <input type="password" id="password" placeholder="Passwort" v-model="typedPassword" />
          </td>
        </tr>
        <button @click="performLogin" class="login">Login</button>
      </table>Noch kein Konto?
      <router-link :to="{ name: 'Register' }" class="router-links noMarginExceptRight">Hier</router-link>registrieren.
      <p>Passwort vergessen? Der Betreiber dieser Seite kann Ihnen einen Link für ein neues schicken.</p>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';

export default {
  name: 'Login',
  data() {
    return {
      // on Login
      typedUsername: '',
      typedPassword: '',
      error: '',
    };
  },
  computed: mapGetters(['user', 'loggedIn']),
  created() {
    document.addEventListener('keypress', this.keyListener);
  },
  unmounted() {
    document.removeEventListener('keypress', this.keyListener);
  },
  methods: {
    ...mapActions(['login', 'logout']),

    keyListener(event) {
      if (event.which === 13 || event.keyCode === 13) {
        event.preventDefault();
        this.loggedIn ? this.performLogout() : this.performLogin();
      }
    },

    async performLogout() {
      try {
        await this.logout();
      } catch (err) {
        console.log(err);
        this.error = 'Der Logout hat nicht funktioniert. Bitte noch einmal versuchen!';
      }
    },

    async performLogin() {
      try {
        await this.login({
          username: this.typedUsername,
          password: this.typedPassword,
        });

        this.$router.push({
          name: 'Home',
        });
      } catch (err) {
        console.log(err);
        this.error =
          err.response?.status === 429
            ? 'Zu viele Versuche. Bitte in 15 Minuten noch einmal probieren!'
            : 'Bitte Benutzernamen und Passwort überprüfen!';
      }
    },
  },
};
</script>

<style scoped>
</style>
