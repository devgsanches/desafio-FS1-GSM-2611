export abstract class Summarizer {
	abstract summarize(text: string): Promise<string>
}
