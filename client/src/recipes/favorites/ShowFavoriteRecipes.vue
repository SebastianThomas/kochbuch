<template>
  <div class="container">
    <p class="error" v-if="error">{{ this.error }}</p>

    <h3>Ihre Lieblingsrezepte</h3>

    <ShowRecipes :items="items"></ShowRecipes>
  </div>
</template>

<script>
// TODO: Implement remove from Favorites directly from here (table..?)

import ShowRecipes from '../ShowRecipes.vue';

import { mapGetters, mapActions } from 'vuex';

export default {
  name: 'ShowFavoriteRecipes',
  data() {
    return {
      error: '',
    };
  },
  components: {
    ShowRecipes,
  },
  computed: {
    ...mapGetters(['user', 'recipes']),
    items() {
      const favorites = this.user?.favorites ?? [];
      return this.recipes.filter(recipe => favorites.includes(recipe._id));
    },
  },
  async created() {
    try {
      await this.fetchRecipes();
    } catch (err) {
      this.error = err.message;
    }
  },
  methods: mapActions(['fetchRecipes']),
};
</script>

<style scoped>
</style>