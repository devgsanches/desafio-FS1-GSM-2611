export const CNJ_NUMBER_REGEX =
	/^(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}|\d{20})$/

export class CaseNumber {
	public value: string

	constructor(value: string) {
		this.value = value
	}

	static create(value: string) {
		return new CaseNumber(value)
	}

	/**
	 * Receive a CNJ number, with or without mask, and return only its digits.
	 *
	 * Example: "5449024-33.2021.8.12.0119" -> "54490243320218120119"
	 *
	 * @param text { string }
	 */
	static createFromText(text: string): CaseNumber {
		return new CaseNumber(text.replace(/\D/g, ''))
	}

	static isValid(text: string): boolean {
		return CNJ_NUMBER_REGEX.test(text.trim())
	}
}
