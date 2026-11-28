import { Summarizer } from '@/domain/communications/application/summarizer/summarizer'

export class FakeSummarizer implements Summarizer {
	async summarize(text: string): Promise<string> {
		return `summary: ${text}`
	}
}
