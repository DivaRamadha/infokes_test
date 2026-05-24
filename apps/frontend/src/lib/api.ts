import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API Error:', err?.response?.data)
    return Promise.reject(err)
  }
)

export default api