<template>
  <section v-if="user?.admin" class="admin-only">
    <p class="badge"><span aria-hidden="true">🔒</span> Nur für Admins sichtbar</p>
    <slot />
  </section>
</template>

<script>
import { mapGetters } from 'vuex';

// Everything only admins may see belongs in here, so that it is marked as such.
// The server checks the rights again.
export default {
  name: 'AdminOnly',
  computed: mapGetters(['user']),
};
</script>

<style scoped>
.admin-only {
  max-width: 50rem;
  margin: 1.5rem auto;
  padding: 0 1rem 1rem;
  border: 3px solid #a33a0a;
  border-radius: 0.5rem;
  background-color: rgba(255, 255, 255, 0.45);
}

.badge {
  width: fit-content;
  margin: 0 auto 1rem;
  padding: 0.3rem 1rem;
  border-radius: 0 0 0.5rem 0.5rem;
  background-color: #a33a0a;
  color: #ffffff;
  font-weight: bold;
}
</style>
