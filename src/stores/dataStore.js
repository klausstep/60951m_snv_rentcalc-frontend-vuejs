import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/api'

export const useDataStore = defineStore('data', {
  state: () => ({
    flats: [],
    flats_total: 0,
    payments: [],
    payments_total: 0,
    charges: [],
    flatPayments: [],
    loading: false,
    errorCode: '',
    errorMessage: '',
    flat: null,
  }),

  actions: {
    async get_flats(page = 0, perpage = 5, search = '') {
      this.loading = true
      try {
        const response = await axios.get(`${API_URL}/flats`, {
          params: { page, perpage, search },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.flats = response.data
      } catch (error) {
        console.error('Ошибка загрузки квартир:', error)
      } finally {
        this.loading = false
      }
    },

    async get_flats_total(search = '') {
      try {
        const response = await axios.get(`${API_URL}/flats_total`, {
          params: { search },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.flats_total = response.data.total
      } catch (error) {
        console.error('Ошибка получения количества квартир:', error)
      }
    },

    async get_flat(id) {
      try {
        const response = await axios.get(`${API_URL}/flats/${id}`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.flat = response.data
      } catch (error) {
        console.error('Ошибка загрузки квартиры:', error)
      }
    },

    async update_flat(formData, id) {
      this.errorCode = ''
      this.errorMessage = ''
      try {
        const response = await axios.post(`${API_URL}/flats/${id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.errorCode = response.data.code
        this.errorMessage = response.data.message
      } catch (error) {
        if (error.response) {
          this.errorCode = 11
          this.errorMessage = error.response.data.message
          console.log(error)
        } else if (error.request) {
          this.errorCode = 12
          this.errorMessage = error.message
          console.log(error)
        } else {
          this.errorCode = 13
          console.log(error)
        }
      }
    },

    async delete_flat(id) {
      this.errorCode = ''
      this.errorMessage = ''
      try {
        const response = await axios.delete(`${API_URL}/flats/${id}`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.errorCode = response.data.code
        this.errorMessage = response.data.error || response.data.message || ''
      } catch (error) {
        if (error.response) {
          this.errorCode = 11
          this.errorMessage = error.response.data.message
          console.log(error)
        } else if (error.request) {
          this.errorCode = 12
          this.errorMessage = error.message
          console.log(error)
        } else {
          this.errorCode = 13
          console.log(error)
        }
      }
    },

    async get_payments(page = 0, perpage = 5) {
      this.loading = true
      try {
        const response = await axios.get(`${API_URL}/payments`, {
          params: { page, perpage },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.payments = response.data
      } catch (error) {
        console.error('Ошибка загрузки платежей:', error)
      } finally {
        this.loading = false
      }
    },

    async get_payments_total() {
      try {
        const response = await axios.get(`${API_URL}/payments_total`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        this.payments_total = response.data.total
      } catch (error) {
        console.error('Ошибка получения количества платежей:', error)
      }
    },
    async get_charges(flatId, dateFrom, dateTo) {
        this.loading = true
        try {
            const response = await axios.get(`${API_URL}/flats/${flatId}/charges`, {
            params: { date_from: dateFrom, date_to: dateTo },
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
            })
            this.charges = response.data
        } catch (error) {
            console.error('Ошибка загрузки начислений:', error)
        } finally {
            this.loading = false
        }
    },
    async get_flat_payments(flatId, dateFrom, dateTo) {
        try {
            const response = await axios.get(`${API_URL}/flats/${flatId}/payments`, {
            params: { date_from: dateFrom, date_to: dateTo },
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
            })
            this.flatPayments = response.data
        } catch (error) {
            console.error('Ошибка загрузки платежей квартиры:', error)
        }
        },
    async create_flat(formData) {
        this.errorCode = ''
        this.errorMessage = ''
        try {
            const response = await axios.post(`${API_URL}/flats`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Accept: 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
            })
            this.errorCode = response.data.code
            this.errorMessage = response.data.message
        } catch (error) {
            if (error.response) {
            this.errorCode = 11
            this.errorMessage = error.response.data.message
            console.log(error)
            } else if (error.request) {
            this.errorCode = 12
            this.errorMessage = error.message
            console.log(error)
            } else {
            this.errorCode = 13
            console.log(error)
            }
        }
        },    
  },
    
})