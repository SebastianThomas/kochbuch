<template>
  <div class="container">
    <h3>Neues Passwort</h3>

    <p class="error" v-if="error">{{ error }}</p>

    <form @submit.prevent="submit">
      <table>
        <tr>
          <td>
            <label for="password">Passwort:</label>
          </td>
          <td>
            <input type="password" id="password" placeholder="Passwort" autocomplete="new-password" v-model="password1" />
          </td>
        </tr>
        <tr>
          <td>
            <label for="password-control">Passwort - Kontrolle:</label>
          </td>
          <td>
            <input type="password" id="password-control" placeholder="Passwort" autocomplete="new-password" v-model="password2" />
          </td>
        </tr>
      </table>
      <button type="submit">Passwort speichern</button>
    </form>
  </div>
</template>

<script>
import UserService from '../UserService';

export default {
  name: 'ResetPassword',
  data() {
    return {
      password1: '',
      password2: '',
      error: '',
    };
  },
  methods: {
    async submit() {
      try {
        const user = await UserService.resetPassword(
          this.$route.query.code ?? '',
          this.password1,
          this.password2,
        );
        this.$store.commit('setUser', user);
        this.$router.push({ name: 'Home' });
      } catch (err) {
        console.log(err);
        this.error =
          {
            400: 'Bitte beide Felder ausfüllen; die beiden Passwörter müssen gleich sein!',
            403: 'Der Link ist abgelaufen oder schon benutzt. Bitte einen neuen geben lassen!',
          }[err.response?.status] ?? err.message;
      }
    },
  },
};
</script>

<style scoped>
table {
  margin: 0 auto;
}
</style>
