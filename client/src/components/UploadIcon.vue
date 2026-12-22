<template>
  <div class="container">
    <h3>Icon uploaden</h3>

    <p v-if="!loggedIn">Sie sind nicht eingeloggt; loggen Sie sich ein; dann können Sie ein Icon hochladen.</p>
    <form enctype="multipart/form-data" @submit.prevent="submitFile" v-if="loggedIn">
      <table>
        <tr>
          <td>
            <label for="file">Datei auswählen</label>
          </td>
          <td>
            <input type="file" ref="file" accept="image/png" />
          </td>
        </tr>
        <tr>
          <td></td>

          <td>
            <button type="submit">Bestätigen</button>
          </td>
        </tr>
      </table>
    </form>
    <p class="error" v-if="error">{{ error }}</p>
    <p class="message">{{ message }}</p>
  </div>
</template>

<script>
import IconService from '../IconService';

import { mapGetters } from 'vuex';

export default {
  name: 'UploadIcon',
  data() {
    return {
      image: null,
      error: '',
      message: '',
    };
  },
  computed: mapGetters(['loggedIn']),
  methods: {
    async submitFile() {
      this.error = '';
      this.message = 'Bitte kurz warten, das Bild wird gerade hochgeladen. ';

      this.image = this.$refs.file.files[0];

      try {
        await IconService.addPicture(this.image);
        this.$router.push({ name: 'Home' });
      } catch (err) {
        console.log(err);
        this.message = '';
        this.error = 'Dieses Icon konnte leider nicht hochgeladen werden. Erlaubt ist PNG bis 15 MB.';
      }
    },
  },
};
</script>

<style scoped>
</style>
