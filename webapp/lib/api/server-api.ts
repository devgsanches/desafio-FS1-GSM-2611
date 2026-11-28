import axios from 'axios'
import { env } from '@/lib/env'

export const serverApi = axios.create({
	baseURL: env.API_URL,
})
