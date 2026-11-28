'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { type ReactNode, useState } from 'react'

interface QueryProviderProps {
	children: ReactNode
}

const MAX_QUERY_RETRIES = 1
const FIRST_SERVER_ERROR_STATUS = 500

const shouldRetryQuery = (failureCount: number, error: unknown) => {
	const status = isAxiosError(error) ? error.response?.status : undefined
	const isClientError =
		status !== undefined && status < FIRST_SERVER_ERROR_STATUS

	return !isClientError && failureCount < MAX_QUERY_RETRIES
}

const createQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: { refetchOnWindowFocus: false, retry: shouldRetryQuery },
			mutations: { retry: false },
		},
	})

export const QueryProvider = ({ children }: QueryProviderProps) => {
	const [queryClient] = useState(createQueryClient)

	return (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	)
}
