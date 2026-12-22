<template>
  <div class="container">
    <h3>Account-Einstellungen</h3>

    <router-link :to="{name: 'UpdatePassword'}" class="router-links">Passwort ändern</router-link>
    <router-link :to="{name: 'UpdateDescription'}" class="router-links">Beschreibung ändern</router-link>
    <router-link v-if="user?.admin" :to="{name: 'Invites'}" class="router-links">Einladungen</router-link>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'UpdateUser',
  data() {
    return {
      error: '',
    };
  },
  computed: mapGetters(['user']),
};
</script>

<style scoped>
</style>
