<script>
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import { useDataStore } from '@/stores/dataStore'

export default {
  components: { DataTable, Column, Calendar, Dropdown },

  data() {
    return {
      dataStore: useDataStore(),
      selectedFlat: null,
      dateFrom: null,
      dateTo: null,
    }
  },

  computed: {
    charges() {
      return this.dataStore.charges
    },
    flatPayments() {
      return this.dataStore.flatPayments
    },
    loading() {
      return this.dataStore.loading
    },
    flats() {
      return this.dataStore.flats
    },
    totalAccrued() {
      return this.charges.reduce((sum, c) => sum + parseFloat(c.amount), 0)
    },
    totalPaid() {
      return this.flatPayments.reduce((sum, p) => sum + parseFloat(p.sum), 0)
    },
    debt() {
      return this.totalAccrued - this.totalPaid
    },
    groupedCharges() {
    const groups = {}

    this.charges.forEach((charge) => {
        const name = charge.service ? charge.service.name : charge.resource.name
        const period = charge.period.name
        const amount = parseFloat(charge.amount)

        if (!groups[name]) {
        groups[name] = { name, periods: {}, total: 0 }
        }

        groups[name].periods[period] = (groups[name].periods[period] || 0) + amount
        groups[name].total += amount
    })

    return Object.values(groups)
    },
    periods() {
    const periods = new Set()
    this.charges.forEach((c) => periods.add(c.period.name))
    return Array.from(periods)
    },
  },

  methods: {
    async loadData() {
      if (!this.selectedFlat) return
      await this.dataStore.get_charges(this.selectedFlat.id, this.dateFrom, this.dateTo)
      await this.dataStore.get_flat_payments(this.selectedFlat.id, this.dateFrom, this.dateTo)
    },
    async loadFlats() {
      await this.dataStore.get_flats(0, 100) // все квартиры
    },
  },

  async mounted() {
    await this.loadFlats()
    this.selectedFlat = this.flats[0] || null
    this.dateFrom = new Date(2026, 0, 1)
    this.dateTo = new Date(2026, 0, 31)
    this.loadData()
  },
}
</script>

<template>
  <div class="p-4">
    <h1 class="text-2xl font-bold mb-4">
        Начисления по квартире №{{ selectedFlat ? selectedFlat.number : '' }}
    </h1>

    <div class="flex gap-4 mb-4">
  <div>
    <label class="block mb-1">Квартира:</label>
    <Dropdown
      v-model="selectedFlat"
      :options="flats"
      optionLabel="number"
      placeholder="Выберите квартиру"
      @change="loadData"
    />
  </div>
  <div>
    <label class="block mb-1">С:</label>
    <Calendar v-model="dateFrom" dateFormat="dd.mm.yy" @date-select="loadData" />
  </div>
  <div>
    <label class="block mb-1">По:</label>
    <Calendar v-model="dateTo" dateFormat="dd.mm.yy" @date-select="loadData" />
  </div>
</div>

    <DataTable :value="groupedCharges" :loading="loading">
        <Column field="name" header="Услуга/Ресурс" />
        <Column
            v-for="period in periods"
            :key="period"
            :header="period"
        >
            <template #body="{ data }">
            {{ data.periods[period] ? data.periods[period].toFixed(2) : '—' }}
            </template>
        </Column>
        <Column header="Итого">
            <template #body="{ data }">
            <strong>{{ data.total.toFixed(2) }}</strong>
            </template>
        </Column>
    </DataTable>

    <div class="mt-4 grid grid-cols-3 gap-4 text-lg">
  <div class="p-3 rounded border border-gray-600 bg-gray-800 text-white">
    <strong>Начислено:</strong> {{ totalAccrued.toFixed(2) }} руб.
  </div>
  <div class="p-3 rounded border border-gray-600 bg-gray-800 text-white">
    <strong>Оплачено:</strong> {{ totalPaid.toFixed(2) }} руб.
  </div>
  <div class="p-3 rounded border border-gray-600 bg-gray-800 text-white">
    <strong>Долг:</strong> {{ debt.toFixed(2) }} руб.
  </div>
</div>
  </div>
</template>