<template>
  <div class="container">
    <h3>Einladungen</h3>

    <p class="error" v-if="error">{{ error }}</p>

    <p v-if="!user?.admin">Nur Admins können jemanden einladen.</p>

    <div v-if="user?.admin">
      <p>Mit einem Einladungscode kann sich genau eine Person registrieren.</p>
      <button @click="createInvite">Einladungscode erstellen</button>

      <div v-if="invite" class="invite">
        <p>Code: <code>{{ invite.code }}</code></p>
        <p>
          Oder als Link:
          <a :href="link" class="router-links noMargin">{{ link }}</a>
        </p>
        <p>Gültig bis {{ validUntil }}. Der Code wird nur jetzt angezeigt.</p>
      </div>

      <h4>Wer hat wen eingeladen?</h4>
      <ul class="network">
        <li
          v-for="entry in network"
          :key="entry._id"
          :style="{ marginLeft: `${entry.depth * 1.5}rem` }"
        >
          <router-link
            :to="{ name: 'User', params: { username: entry.username } }"
            class="router-links noMargin"
          >{{ entry.username }}</router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import InviteService from '../InviteService';

import { mapGetters } from 'vuex';

export default {
  name: 'Invites',
  data() {
    return {
      invite: null,
      users: [],
      error: '',
    };
  },
  computed: {
    ...mapGetters(['user']),
    link() {
      const { href } = this.$router.resolve({
        name: 'Register',
        query: { code: this.invite.code },
      });
      return new URL(href, window.location.href).href;
    },
    validUntil() {
      return new Date(this.invite.expiresAt).toLocaleDateString('de-DE');
    },
    // Everyone below the user who invited them, with their depth in the tree
    network() {
      const isRoot = user => user.invited_by === user._id;
      const withInvited = (user, depth) => [
        { ...user, depth },
        ...this.users
          .filter(other => other.invited_by === user._id && !isRoot(other))
          .flatMap(other => withInvited(other, depth + 1)),
      ];
      return this.users.filter(isRoot).flatMap(user => withInvited(user, 0));
    },
  },
  watch: {
    // After a reload the user arrives later than this page.
    user: {
      immediate: true,
      async handler(user) {
        if (!user?.admin) return;
        try {
          this.users = await InviteService.getNetwork();
        } catch (err) {
          this.error = err.message;
        }
      },
    },
  },
  methods: {
    async createInvite() {
      this.error = '';
      try {
        this.invite = await InviteService.createInvite();
      } catch (err) {
        this.error = err.message;
      }
    },
  },
};
</script>

<style scoped>
.invite {
  overflow-wrap: anywhere;
}

.network {
  width: fit-content;
  margin: 0 auto;
  text-align: left;
}
</style>
