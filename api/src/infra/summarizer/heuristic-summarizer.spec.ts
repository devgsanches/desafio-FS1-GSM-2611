import { HeuristicSummarizer } from './heuristic-summarizer'

describe('HeuristicSummarizer', () => {
	let sut: HeuristicSummarizer

	beforeEach(() => {
		sut = new HeuristicSummarizer() // system under test
	})

	it('should drop clerical boilerplate', async () => {
		const summary = await sut.summarize(
			'Cite-se a parte ré para apresentar contestação. Publique-se. Intimem-se. Cumpra-se.',
		)

		expect(summary).toBe('Cite-se a parte ré para apresentar contestação.')
	})

	it('should highlight the deadline', async () => {
		const summary = await sut.summarize(
			'Fica a parte autora intimada para, no prazo de 10 dias úteis, manifestar-se sobre a RPV. Publique-se.',
		)

		expect(summary.startsWith('Prazo: 10 dias úteis.')).toBe(true)
	})

	it('should highlight a final decision', async () => {
		const summary = await sut.summarize(
			'Certifica-se que a presente decisão transitou em julgado em 16/08/2025. Arquivem-se os autos.',
		)

		expect(summary.startsWith('Decisão transitada em julgado.')).toBe(true)
	})

	it('should keep at most two sentences in the original order', async () => {
		const summary = await sut.summarize(
			'Primeira frase sem termos. Determino a juntada dos documentos. Advirta-se sobre a multa do art. 77. Última frase.',
		)

		expect(summary).toBe(
			'Determino a juntada dos documentos. Advirta-se sobre a multa do art. 77.',
		)
	})
})
