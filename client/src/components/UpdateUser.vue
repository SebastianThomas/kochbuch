<template>
  <div class="container">
    <h3>Account-Einstellungen</h3>

    <router-link :to="{name: 'UpdatePassword'}" class="router-links">Passwort ändern</router-link>
    <router-link :to="{name: 'UpdateDescription'}" class="router-links">Beschreibung ändern</router-link>

    <AdminOnly>
      <router-link :to="{name: 'Invites'}" class="router-links">Einladungen und Benutzer</router-link>
    </AdminOnly>
  </div>
</template>

<script>
import AdminOnly from './AdminOnly.vue';

export default {
  name: 'UpdateUser',
  components: {
    AdminOnly,
  },
  data() {
    return {
      error: '',
    };
  },
};
</script>

<style scoped>
</style>
