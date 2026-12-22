<template>
  <li :class="{ nested }">
    <slot :person="person" />
    <ul v-if="invited.length">
      <InviteTree
        v-for="other in invited"
        :key="other._id"
        :person="other"
        :users="users"
        nested
      >
        <template #default="slotProps">
          <slot v-bind="slotProps" />
        </template>
      </InviteTree>
    </ul>
  </li>
</template>

<script>
// One person with everybody they invited below; the slot shows a single person.
export default {
  name: 'InviteTree',
  props: {
    person: { type: Object, required: true },
    users: { type: Array, required: true },
    nested: Boolean,
  },
  computed: {
    invited() {
      const { _id } = this.person;
      return this.users.filter(
        other => other.invited_by === _id && other._id !== _id,
      );
    },
  },
};
</script>

<style scoped>
ul {
  margin: 0;
  padding: 0 0 0 1rem;
}

li {
  position: relative;
  margin: 0;
  list-style: none;
}

.nested {
  padding: 0.5rem 0 0 1.25rem;
}

/* The lines: down along the siblings, and across to each person */
.nested::before,
.nested::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  margin: 0;
  border: 0 solid var(--textColor);
}

.nested::before {
  height: 100%;
  border-left-width: 2px;
}

.nested:last-child::before {
  height: 1.75rem;
}

.nested::after {
  top: 1.75rem;
  width: 1.25rem;
  border-top-width: 2px;
}
</style>
