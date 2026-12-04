<template>
  <div class="container mt-4">
    <Toast />
    <div class="card">
      <div class="card-header">Добавление квартиры</div>
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label">ID дома</label>
          <InputText v-model="idHouse" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Номер квартиры</label>
          <InputText v-model="number" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Площадь</label>
          <InputText v-model="area" class="form-control" />
        </div>
        <div class="mb-3">
          <label class="form-label">Количество жильцов</label>
          <InputText v-model="residents" class="form-control" />
        </div>
        <div class="mb-3">
          <input type="file" id="file-input" accept="image/*" style="display: none" @change="changeCaption" />
          <label for="file-input" id="file-label" class="p-button p-component">
            <span class="pi pi-upload mx-3"></span>Выбрать изображение
          </label>
        </div>
        <Button label="Добавить" icon="pi pi-check" @click="submit" />
      </div>
    </div>
  </div>
</template>

<script>
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import { useDataStore } from '@/stores/dataStore'

export default {
  name: 'CreateFlat',
  components: { InputText, Button, Toast },
  data() {
    return {
      dataStore: useDataStore(),
      idHouse: '',
      number: '',
      area: '',
      residents: '',
      flatImage: null,
    }
  },
  computed: {
    errorMessage() {
      return this.dataStore.errorMessage
    },
    errorCode() {
      return this.dataStore.errorCode
    },
  },
  methods: {
    changeCaption(event) {
      const file = event.target.files[0]
      if (file) {
        document.getElementById('file-label').innerHTML =
          '<span class="pi pi-file mx-3"></span>' + file.name
        this.flatImage = file
      } else {
        document.getElementById('file-label').innerHTML =
          '<span class="pi pi-upload mx-3"></span>Выбрать изображение'
        this.flatImage = null
      }
    },
    async submit() {
      const formData = new FormData()
      formData.append('id_house', this.idHouse)
      formData.append('number', this.number)
      formData.append('area', this.area)
      formData.append('residents', this.residents)
      if (this.flatImage) formData.append('image', this.flatImage)

      await this.dataStore.create_flat(formData)

      if (this.errorCode === 0) {
        this.$toast.add({ severity: 'success', summary: 'Успех', detail: this.errorMessage, life: 3000 })
      } else {
        this.$toast.add({ severity: 'error', summary: 'Ошибка', detail: this.errorMessage, life: 5000 })
      }
    },
  },
}
</script>