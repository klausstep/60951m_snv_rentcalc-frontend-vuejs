<template>
  <div class="container mt-4">
    <Toast />
    <div class="card">
      <div class="card-header">{{ isEdit ? 'Редактирование' : 'Добавление' }} квартиры</div>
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
        <div class="mb-3" v-if="isEdit && dataStore.flat && dataStore.flat.picture_url">
          <label class="form-label">Текущее фото</label>
          <div>
            <Image :src="dataStore.flat.picture_url" alt="Текущее фото" width="120" preview />
          </div>
        </div>
        <div class="mb-3">
          <input type="file" id="file-input" accept="image/*" style="display: none" :required="!isEdit" @change="changeCaption" />
          <label for="file-input" id="file-label" class="p-button p-component">
            <span class="pi pi-upload mx-3"></span>{{ isEdit ? 'Заменить изображение' : 'Выбрать изображение' }}
          </label>
        </div>
        <Button :label="isEdit ? 'Сохранить' : 'Создать'" icon="pi pi-check" @click="saveFlat" />
      </div>
    </div>
  </div>
</template>

<script>
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import Image from 'primevue/image'
import { useDataStore } from '@/stores/dataStore'

export default {
  name: 'CreateFlat',
  components: { InputText, Button, Toast, Image },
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
    isEdit() {
      return !!this.$route.params.id
    },
    flatId() {
      return this.$route.params.id
    },
    errorMessage() {
      return this.dataStore.errorMessage
    },
    errorCode() {
      return this.dataStore.errorCode
    },
  },
  watch: {
    flatId: {
      immediate: true,
      async handler(id) {
        if (!id) return
        await this.dataStore.get_flat(id)
        const f = this.dataStore.flat
        if (f) {
          this.idHouse = f.id_house
          this.number = f.number
          this.area = f.area
          this.residents = f.residents
        }
      },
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
          '<span class="pi pi-upload mx-3"></span>' + (this.isEdit ? 'Заменить изображение' : 'Выбрать изображение')
        this.flatImage = null
      }
    },
    async saveFlat() {
      const formData = new FormData()
      formData.append('id_house', this.idHouse)
      formData.append('number', this.number)
      formData.append('area', this.area)
      formData.append('residents', this.residents)
      if (this.flatImage) formData.append('image', this.flatImage)

      if (this.isEdit) {
        await this.dataStore.update_flat(formData, this.flatId)
      } else {
        await this.dataStore.create_flat(formData)
      }

      if (this.errorCode === 0) {
        this.$toast.add({ severity: 'success', summary: 'Успех', detail: this.errorMessage, life: 3000 })
        if (this.isEdit) this.$router.push('/flats')
      } else {
        this.$toast.add({ severity: 'error', summary: 'Ошибка', detail: this.errorMessage, life: 5000 })
      }
    },
  },
}
</script>