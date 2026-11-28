import { Fragment } from 'react'

interface HighlightedTextProps {
	text: string
	term: string
	isHighlighted: boolean
}

const escapeRegExp = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const HighlightedText = ({
	text,
	term,
	isHighlighted,
}: HighlightedTextProps) => {
	if (!isHighlighted) return text

	const parts = text.split(new RegExp(`(${escapeRegExp(term)})`, 'gi'))
	const normalizedTerm = term.toLowerCase()

	return parts.map((part, index) =>
		part.toLowerCase() === normalizedTerm ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: partes derivadas de um texto estático
			<strong key={index} className="font-bold text-feedback-red-500">
				{part}
			</strong>
		) : (
			// biome-ignore lint/suspicious/noArrayIndexKey: partes derivadas de um texto estático
			<Fragment key={index}>{part}</Fragment>
		),
	)
}
