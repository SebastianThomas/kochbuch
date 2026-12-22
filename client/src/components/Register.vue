<template>
  <div class="container">
    <h3>Registrierung</h3>

    <p class="error" v-if="error">{{ this.error }}</p>

    <table>
      <tr>
        <td>
          <label for="username">Benutzername:</label>
        </td>
        <td>
          <input type="text" id="username" placeholder="Benutzername" v-model="username" />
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
          <label for="password-control">Passwort - Kontrolle:</label>
        </td>
        <td>
          <input type="password" id="password-control" placeholder="Passwort" v-model="password2" />
        </td>
      </tr>
      <tr>
        <td>
          <label for="invite-code">Einladungscode:</label>
        </td>
        <td>
          <input type="text" id="invite-code" placeholder="Einladungscode" autocomplete="off" v-model="inviteCode" />
        </td>
      </tr>
      <button @click="register">Registrieren</button>
    </table>
  </div>
</template>

<script>
import UserService from '../UserService';

export default {
  name: 'Register',
  data() {
    return {
      username: '',
      password1: '',
      password2: '',
      inviteCode: this.$route.query.code ?? '', // from an invite link
      error: '',
    };
  },
  methods: {
    async register() {
      await UserService.insertUser({
        username: this.username,
        password1: this.password1,
        password2: this.password2,
        inviteCode: this.inviteCode,
      })
        .then(response => {
          if (response.status - 200 > 100) {
            this.error = `Fehler: \nStatuscode: ${response.status}\nFehler: ${response}`;
          } else {
            this.$router.push({ name: 'Login' });
          }
        })
        .catch(err => {
          console.log(err);
          this.error =
            {
              400: 'Bitte alles ausfüllen; die beiden Passwörter müssen gleich sein!',
              403: 'Der Einladungscode ist falsch, abgelaufen oder schon benutzt!',
              409: 'Der Benutzername ist bereits vergeben!',
            }[err.response?.status] ?? err.message;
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
