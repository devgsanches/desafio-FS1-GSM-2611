export const CNJ_NUMBER_REGEX =
	/^(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}|\d{20})$/

export const FIRST_PAGE = 1

export const APP_ROUTES = {
	communications: '/',
	caseDetails: (caseNumber: string) =>
		`/processos/${encodeURIComponent(caseNumber)}`,
} as const

export const COMMUNICATION_FILTER_PARAMS = {
	caseNumber: 'numeroProcesso',
	court: 'tribunal',
	startDate: 'dataInicio',
	endDate: 'dataFim',
	page: 'page',
} as const

export const BECAME_FINAL_TERM = 'transitou em julgado'

export const COMMUNICATION_MESSAGES = {
	loading: 'Carregando comunicações...',
	empty: 'Nenhuma comunicação encontrada',
	emptyDescription:
		'Não encontramos resultados para os filtros aplicados. Tente ajustar os critérios de busca.',
	error: 'Não foi possível carregar as comunicações. Tente novamente.',
	invalidFilters: 'Filtros inválidos. Revise os valores informados.',
	caseLoading: 'Carregando processo...',
	caseNotFound: 'Processo não encontrado.',
	caseError: 'Não foi possível carregar o processo. Tente novamente.',
	caseEmpty: 'Este processo ainda não tem movimentações.',
	invalidCaseNumber: 'Número de processo inválido.',
} as const

const LOREM_PARAGRAPH =
	'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin et leo tempor nunc facilisis placerat. Aliquam maximus sem risus, vitae scelerisque turpis dictum sit amet. Donec id tellus consequat, tristique metus vitae, interdum libero. Nullam tempus accumsan eros. Nullam id sem lectus. Curabitur volutpat justo in lorem commodo gravida. Nunc quis magna nisl. Interdum et malesuada fames ac ante ipsum primis in faucibus. Aenean nec erat elementum, efficitur velit a, volutpat mi.'

const MAURIS_PARAGRAPH =
	'Mauris vehicula, ligula et convallis scelerisque, eros tellus vehicula sem, nec gravida ante mi sit amet sem. Mauris aliquam scelerisque justo, at facilisis sem tristique ut. Vestibulum lorem mauris, fringilla vel fringilla sit amet, lobortis vitae enim. Vivamus id nunc ut neque sodales mollis in non ligula. Cras sed elementum felis. Phasellus sit amet eros interdum, ornare sapien id, elementum tellus. Maecenas eu pharetra felis, vel molestie velit. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Curabitur sit amet turpis id ligula pulvinar pellentesque. Praesent lacinia elementum mattis. Suspendisse aliquam gravida massa, venenatis volutpat tortor pharetra nec. Vestibulum ullamcorper risus sapien, non ultrices libero rutrum in. Cras magna nisi, convallis at orci non, commodo lobortis nulla. Nam accumsan auctor arcu in porttitor.'

export const SUMMARY_PLACEHOLDER = [
	LOREM_PARAGRAPH,
	MAURIS_PARAGRAPH,
	LOREM_PARAGRAPH,
	MAURIS_PARAGRAPH,
].join('\n')
