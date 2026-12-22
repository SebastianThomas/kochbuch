<template>
  <div class="container">
    <p class="error" v-if="error">{{ this.error }}</p>

    <h3>Rezept hinzufügen</h3>
    <p>
      Vielen Dank, dass Sie ein Rezept hinzufügen wollen. Haben Sie das Rezept
      bereits einmal ausprobiert? Bitte fügen Sie nur gute Rezepte zu diesem
      Kochbuch hinzu!
    </p>
    <p>
      Sollten Sie sich mit einer Mengenangabe vertan haben, oder etwas falsch
      eingegeben oder vergessen haben, können Sie dies jederzeit korrigieren.
    </p>

    <div>
      <table width="100%">
        <tr>
          <th>Beschreibung</th>
          <th>Einfügen</th>
        </tr>
        <tr>
          <td>
            <hr class="fatHr" />
          </td>
          <td>
            <hr class="fatHr" />
          </td>
        </tr>
        <tr>
          <td>
            <label for="titleInput">Titel:</label>
          </td>
          <td>
            <textarea
              :rows="1"
              :cols="50"
              type="text"
              v-model="title"
              id="titleInput"
              placeholder="Titel"
            />
          </td>
        </tr>

        <tr>
          <td>
            <hr />
          </td>
          <td>
            <hr />
          </td>
        </tr>

        <tr>
          <td>
            <label for="ingredientsInput">Zutaten:</label>
          </td>
          <td>
            <div id="ingredientsInput">
              <table>
                <tr>
                  <th>Zutat</th>
                  <th>Menge</th>
                </tr>
                <tr v-for="(ingredient, index) in ingredients" :key="index">
                  <td>
                    <input type="text" v-model="ingredient.name" @keypress="keyPressOnInput(e)" />
                  </td>
                  <td>
                    <input type="text" v-model="ingredient.amount" @keypress="keyPressOnInput(e)" />
                  </td>
                </tr>
              </table>

              <button @click="addIngredient">Eine weitere Zutat hinzufügen</button>
            </div>
          </td>
        </tr>

        <tr>
          <td>
            <hr />
          </td>
          <td>
            <hr />
          </td>
        </tr>

        <tr>
          <td>
            <label for="descriptionInput">Beschreibung:</label>
          </td>
          <td>
            <textarea
              type="text"
              :rows="descriptionHeight"
              :cols="descriptionWidth"
              v-model="description"
              id="descriptionInput"
              placeholder="Beschreibung"
            />
          </td>
        </tr>

        <tr>
          <td>
            <hr />
          </td>
          <td>
            <hr />
          </td>
        </tr>

        <tr>
          <td>
            <label for="recipeTypeInput">Rezept-Typ:</label>
          </td>
          <td>
            <select type="text" v-model="recipeType" id="recipeTypeInput">
              <option disabled value>Bitte auswählen</option>
              <option value="appetizer">Vorspeise / Salat</option>
              <option value="hearty">Hauptspeise</option>
              <option value="sweet">Nachspeise / süßes Gericht</option>
              <option value="bread">Brote / Brötchen</option>
              <option value="bakery">Backwaren außer Brote / Brötchen</option>
            </select>
          </td>
        </tr>

        <tr>
          <td>
            <hr />
          </td>
          <td>
            <hr />
          </td>
        </tr>
        <tr>
          <td>Hinzufügen:</td>
          <td>
            <button type="submit" @click="createItem()" id="submit">Bestätigen</button>
          </td>
        </tr>
      </table>
    </div>
  </div>
</template>

<script>
import ItemService from '../ItemService';

export default {
  name: 'AddRecipe',
  data() {
    return {
      title: '',
      ingredients: [],
      description: '',
      recipeType: '',
      descriptionWidth:
        window.innerWidth / 9 < 50
          ? window.innerWidth / 15
          : window.innerWidth / 9,
      descriptionHeight: 10,

      error: '',
    };
  },
  created() {
    document.addEventListener('keypress', event => this.keyListener(event));
  },
  mounted() {
    this.addIngredient();
  },
  unmounted() {
    document.removeEventListener('keypress', event => this.keyListener(event));
  },
  methods: {
    keyPressOnInput(e) {
      if (e.keyCode === 13) {
        e.preventDefault();
        this.addIngredient();
      }
    },
    removeEmptyIngredients() {
      this.ingredients = this.ingredients.filter(el => el.name !== '');
    },
    async createItem() {
      if (!this.recipeType) {
        this.error = 'Sie müssen einen Rezept-Typ auswählen!';
        return;
      }

      this.removeEmptyIngredients();

      await ItemService.insertItem(
        this.title,
        this.ingredients,
        this.description,
        this.recipeType,
      )
        .then(response => {
          if (response.status - 200 > 100) {
            this.error = `Fehler: \nStatuscode: ${response.status}\nFehler: ${response}`;
          } else {
            this.$router.push({ name: 'Home' });
          }
        })
        .catch(err => {
          this.error = err.message;
        });
    },
    addIngredient() {
      this.ingredients.push({
        name: '',
        amount: '',
      });
    },
  },
};
</script>

<style scoped>
* {
  text-align: center;
  margin: 0 auto;
}

#submit {
  color: #ffffff;
  background-color: #00ff00;
  margin: 0 auto;
  text-align: center;
}
</style>
