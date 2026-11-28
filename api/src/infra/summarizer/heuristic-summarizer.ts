import { Injectable } from '@nestjs/common'
import { Summarizer } from '@/domain/communications/application/summarizer/summarizer'

const MAX_SENTENCES = 2

const BOILERPLATE_PATTERNS = [
	/^publique-se\.?$/i,
	/^registre-se\.?$/i,
	/^intime(m)?-se\.?$/i,
	/^cumpra-se\.?$/i,
]

const RELEVANT_TERMS = [
	'prazo',
	'dias',
	'intimad',
	'cite-se',
	'citad',
	'contesta',
	'sentença',
	'senten',
	'julg',
	'recurso',
	'audiência',
	'manifest',
	'pagamento',
	'multa',
	'determino',
	'defiro',
	'indefiro',
	'homologo',
]

const DEADLINE_REGEX = /prazo(?: legal)? de (\d+) \(?\w*\)? ?dias( úteis)?/i
const FINAL_DECISION_REGEX = /transitou em julgado/i

@Injectable()
export class HeuristicSummarizer implements Summarizer {
	async summarize(text: string): Promise<string> {
		const sentences = text
			.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú])/)
			.map((sentence) => sentence.trim())
			.filter(Boolean)
			.filter(
				(sentence) =>
					!BOILERPLATE_PATTERNS.some((pattern) => pattern.test(sentence)),
			)

		const selected = sentences
			.map((sentence, index) => ({
				sentence,
				index,
				score: this.score(sentence),
			}))
			.sort((a, b) => b.score - a.score || a.index - b.index)
			.slice(0, MAX_SENTENCES)
			.sort((a, b) => a.index - b.index)
			.map(({ sentence }) => sentence)

		const highlights: string[] = []

		const deadline = text.match(DEADLINE_REGEX)
		if (deadline) {
			highlights.push(`Prazo: ${deadline[1]} dias${deadline[2] ?? ''}.`)
		}

		if (FINAL_DECISION_REGEX.test(text)) {
			highlights.push('Decisão transitada em julgado.')
		}

		return [...highlights, ...selected].join(' ')
	}

	private score(sentence: string): number {
		const normalized = sentence.toLowerCase()

		return RELEVANT_TERMS.filter((term) => normalized.includes(term)).length
	}
}
