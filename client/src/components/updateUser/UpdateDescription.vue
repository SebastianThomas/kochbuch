<template>
  <div class="container">
    <h3>Account-Einstellungen: Beschreibung</h3>

    <p class="error" v-if="error">{{ this.error }}</p>

    <table width="100%">
      <tr>
        <td>
          <label for="username">Benutzername:</label>
        </td>
        <td>
          <p id="username">{{ user?.username }}</p>
        </td>
      </tr>
      <tr width="100%">
        <td>Beschreibung:</td>
        <td width="100%">
          <textarea name="description" id="description" v-model="description" rows="10" />
        </td>
      </tr>
      <tr>
        <td>Bestätigen:</td>
        <td>
          <button @click="updateUser">Beschreibung ändern</button>
        </td>
      </tr>
    </table>
  </div>
</template>

<script>
import UserService from '../../UserService';

import { mapGetters } from 'vuex';

export default {
  name: 'UpdateDescription',
  data() {
    return {
      description: '',
      error: '',
    };
  },
  computed: mapGetters(['user']),
  watch: {
    // After a reload the user arrives later than this page.
    user: {
      immediate: true,
      handler(user) {
        if (user) this.description = user.description ?? '';
      },
    },
  },
  methods: {
    async updateUser() {
      await UserService.updateDescription(this.user?._id, this.description)
        .then(response => {
          if (response.status - 200 > 100) {
            this.error = `Fehler: \nStatuscode: ${response.status}\nFehler: ${response}`;
          } else {
            this.$store.commit('setUser', response.data);
            this.$router.push({
              name: 'User',
              params: { username: this.user.username },
            });
          }
        })
        .catch(err => {
          console.log(err);
          this.error = err.message;
        });
    },
  },
};
</script>

<style scoped>
table {
  margin: 0 auto;
}

textarea {
  width: 90%;
}
</style>
