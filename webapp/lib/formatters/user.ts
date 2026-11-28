const NAME_SEPARATOR_REGEX = /\s+/

export const getInitials = (fullName: string) => {
	const words = fullName.trim().split(NAME_SEPARATOR_REGEX).filter(Boolean)

	if (words.length === 0) return ''

	const firstName = words[0]
	const lastName = words.length > 1 ? words[words.length - 1] : ''

	return `${firstName.charAt(0)}${lastName.charAt(0)}`.toLocaleUpperCase(
		'pt-BR',
	)
}
