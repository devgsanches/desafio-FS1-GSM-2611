import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { QueryProvider } from '@/components/providers/query-provider'
import './globals.css'

const inter = Inter({
	variable: '--font-inter',
	subsets: ['latin'],
})

export const metadata: Metadata = {
	title: 'JusCash',
	description: 'Antecipe honorários advocatícios com a JusCash',
}

const RootLayout = ({ children }: LayoutProps<'/'>) => {
	return (
		<html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
			<body className="flex min-h-full flex-col font-sans">
				<QueryProvider>{children}</QueryProvider>
			</body>
		</html>
	)
}

export default RootLayout
