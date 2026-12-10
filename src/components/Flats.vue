<script>
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Image from 'primevue/image'
import { useDataStore } from '@/stores/dataStore'
import ConfirmPopup from 'primevue/confirmpopup'
import Toast from 'primevue/toast'

export default {
  components: { DataTable, Column, Button, Image, InputText, ConfirmPopup, Toast },

  data() {
    return {
      dataStore: useDataStore(),
      page: 0,
      perpage: 5,
      offset: 0,
      search: '',
    }
  },

  computed: {
    flats() {
      return this.dataStore.flats
    },
    flats_total() {
      return this.dataStore.flats_total
    },
    loading() {
      return this.dataStore.loading
    },
    error_code() {
      return this.dataStore.errorCode
    },
    error_message() {
      return this.dataStore.errorMessage
    },
  },

  methods: {
    async loadData() {
      await this.dataStore.get_flats(this.page, this.perpage, this.search)
      await this.dataStore.get_flats_total(this.search)
    },

    onPageChange(event) {
      this.page = event.page
      this.perpage = event.rows
      this.offset = event.first
      this.loadData()
    },

    onPushSearchButton() {
      this.page = 0
      this.offset = 0
      this.loadData()
    },
    openPopupConfirm(event, data) {
      this.$confirm.require({
        target: event.currentTarget,
        message: 'Вы уверены, что хотите удалить квартиру ' + data.id + '?',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Да',
        rejectLabel: 'Нет',
        accept: () => {
          this.deleteFlat(data.id)
        },
      })
    },
    async deleteFlat(id) {
      await this.dataStore.delete_flat(id)
      if (this.error_code > 0) {
        this.$toast.add({ severity: 'error', summary: 'Ошибка удаления квартиры ' + id, detail: this.error_message + ' ' 
        + this.error_code, life: 4000 })
      } else {
        this.$toast.add({ severity: 'success', summary: 'Квартира ' + id + ' успешно удалена', detail: this.error_message, life: 4000 })
      }
      this.loadData()
    },
        selectRow(data) {
      this.$router.push('/createFlat/' + data.id)
      },
  },
  mounted() {
    this.loadData()
  },
}
</script>

<template>
  <div class="p-4">
    <h1 class="text-2xl font-bold mb-4">Мои квартиры</h1>

    <DataTable
      :value="flats"
      :lazy="true"
      :loading="loading"
      :paginator="true"
      :rows="perpage"
      :rowsPerPageOptions="[2, 5, 10]"
      :totalRecords="flats_total"
      :first="offset"
      @page="onPageChange"
      >
      <template #header>
        <InputText v-model="search" type="text" id="search" placeholder="Номер квартиры" class="m-2 sm:w-auto" />
        <Button type="button" @click="onPushSearchButton()" icon="pi pi-search" label="Найти" />
      </template>
      <Column field="id" header="ID" />
      <Column field="number" header="Номер квартиры" />
      <Column field="area" header="Площадь, м²" />
      <Column field="residents" header="Жильцов" />
      <Column field="house.name" header="Дом" />
      <Column header="Фото">
        <template #body="slotProps">
          <span v-if="slotProps.data.picture_url" class="flat-thumb">
            <Image :src="slotProps.data.picture_url" alt="Фото квартиры" width="60" preview />
          </span>
          <span v-else class="text-muted">нет фото</span>
        </template>
      </Column>
      <Column header="Действия">
        <template #body="{ data }">
          <Button icon="pi pi-times-circle" @click="openPopupConfirm($event, data)" severity="secondary" rounded />
          <Button icon="pi pi-file-edit" @click="selectRow(data)" severity="secondary" rounded />
        </template>
      </Column>

      <template #footer>
        <RouterLink to="/createFlat">
          <Button label="Добавить квартиру" icon="pi pi-plus" />
        </RouterLink>
      </template>
    </DataTable>
    <ConfirmPopup></ConfirmPopup>
    <Toast></Toast>
  </div>
</template>

<style scoped>
.flat-thumb :deep(img) {
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}
</style>