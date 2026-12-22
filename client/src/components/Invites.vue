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
          <a :href="linkTo('Register', invite)" class="router-links noMargin">{{ linkTo('Register', invite) }}</a>
        </p>
        <p>Gültig bis {{ validUntil(invite) }}. Der Code wird nur jetzt angezeigt.</p>
      </div>

      <h4>Wer hat wen eingeladen?</h4>
      <p>Passwort vergessen? Der Link gilt einmal und 24 Stunden lang.</p>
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
          <button @click="createReset(entry)">Passwort-Link</button>
          <div v-if="reset?.userId === entry._id" class="invite">
            <p>
              Link für {{ entry.username }}, gültig bis {{ validUntil(reset) }}:
              <a :href="linkTo('ResetPassword', reset)" class="router-links noMargin">{{ linkTo('ResetPassword', reset) }}</a>
            </p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import InviteService from '../InviteService';
import UserService from '../UserService';

import { mapGetters } from 'vuex';

export default {
  name: 'Invites',
  data() {
    return {
      invite: null,
      reset: null,
      users: [],
      error: '',
    };
  },
  computed: {
    ...mapGetters(['user']),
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
    linkTo(name, { code }) {
      const { href } = this.$router.resolve({ name, query: { code } });
      return new URL(href, window.location.href).href;
    },
    validUntil({ expiresAt }) {
      return new Date(expiresAt).toLocaleString('de-DE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    },
    async createReset({ _id }) {
      this.error = '';
      try {
        this.reset = { userId: _id, ...(await UserService.createReset(_id)) };
      } catch (err) {
        this.error = err.message;
      }
    },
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
