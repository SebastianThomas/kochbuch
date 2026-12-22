<template>
  <div class="container">
    <h3>Einladungen und Benutzer</h3>

    <p class="error" v-if="error">{{ error }}</p>

    <AdminOnly>
      <h4>Jemanden einladen</h4>
      <p>Mit einem Einladungscode kann sich genau eine Person registrieren.</p>
      <button @click="createInvite">Einladungscode erstellen</button>

      <div v-if="invite" class="link">
        <p>Code: <code>{{ invite.code }}</code></p>
        <p>
          Oder als Link:
          <a :href="linkTo('Register', invite)" class="router-links noMargin">{{ linkTo('Register', invite) }}</a>
        </p>
        <p>Gültig bis {{ validUntil(invite) }}. Der Code wird nur jetzt angezeigt.</p>
      </div>

      <h4>Wer hat wen eingeladen?</h4>
      <p>
        Passwort vergessen? Der Passwort-Link gilt einmal und 24 Stunden lang.
      </p>
      <p class="message" v-if="message">{{ message }}</p>
      <ul class="tree">
        <InviteTree v-for="root in roots" :key="root._id" :person="root" :users="users">
          <template #default="{ person }">
            <div class="person">
              <router-link
                :to="{ name: 'User', params: { username: person.username } }"
                class="router-links name"
              >{{ person.username }}</router-link>
              <span v-if="person.admin" class="role">Admin</span>
              <span class="actions">
                <button @click="createReset(person)">Passwort-Link</button>
                <button v-if="!person.admin" class="delete" @click="deleteUser(person)">Löschen</button>
              </span>
              <p v-if="reset?.userId === person._id" class="link">
                Link für {{ person.username }}, gültig bis {{ validUntil(reset) }}:
                <a :href="linkTo('ResetPassword', reset)" class="router-links noMargin">{{ linkTo('ResetPassword', reset) }}</a>
              </p>
            </div>
          </template>
        </InviteTree>
      </ul>
    </AdminOnly>
  </div>
</template>

<script>
import InviteService from '../InviteService';
import UserService from '../UserService';

import AdminOnly from './AdminOnly.vue';
import InviteTree from './InviteTree.vue';

export default {
  name: 'Invites',
  components: {
    AdminOnly,
    InviteTree,
  },
  data() {
    return {
      invite: null,
      reset: null,
      users: [],
      error: '',
      message: '',
    };
  },
  computed: {
    // The first admin was invited by nobody and points to itself.
    roots() {
      return this.users.filter(user => user.invited_by === user._id);
    },
  },
  created() {
    this.run(this.loadUsers);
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
    async run(action) {
      this.error = '';
      this.message = '';
      try {
        await action();
      } catch (err) {
        this.error = err.message;
      }
    },
    async loadUsers() {
      this.users = await InviteService.getNetwork();
    },
    createInvite() {
      return this.run(async () => {
        this.invite = await InviteService.createInvite();
      });
    },
    createReset({ _id }) {
      return this.run(async () => {
        this.reset = { userId: _id, ...(await UserService.createReset(_id)) };
      });
    },
    deleteUser({ _id, username }) {
      const question = `${username} wirklich löschen? Das lässt sich nicht rückgängig machen. Die Rezepte von ${username} bleiben erhalten.`;
      if (!window.confirm(question)) return null;

      return this.run(async () => {
        await UserService.deleteUser(_id);
        await this.loadUsers();
        this.message = `${username} wurde gelöscht.`;
      });
    },
  },
};
</script>

<style scoped>
h4 {
  margin-top: 1.5rem;
}

.link {
  overflow-wrap: anywhere;
}

.tree {
  margin: 0;
  padding: 0;
  text-align: left;
}

.person {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  margin: 0;
  padding: 0.25rem 0.75rem;
  border: 2px solid var(--textColor);
  border-radius: 0.5rem;
  background-color: #ffffff;
}

.person .name {
  flex: 1;
  min-width: 7rem;
  margin: 0;
  overflow-wrap: anywhere;
}

.person .link {
  flex-basis: 100%;
  margin: 0;
}

.role {
  padding: 0.1rem 0.5rem;
  border-radius: 0.25rem;
  background-color: #a33a0a;
  color: #ffffff;
  font-size: 0.85rem;
}

.actions {
  white-space: nowrap;
}

.delete {
  color: #a30000;
}
</style>
