import { CaseNumber } from './case-number'

describe('CaseNumber', () => {
	it('should remove the CNJ mask', () => {
		const caseNumber = CaseNumber.createFromText('5449024-33.2021.8.12.0119')

		expect(caseNumber.value).toBe('54490243320218120119')
	})

	it('should keep a number without mask', () => {
		const caseNumber = CaseNumber.createFromText('54490243320218120119')

		expect(caseNumber.value).toBe('54490243320218120119')
	})

	it.each(['5449024-33.2021.8.12.0119', '54490243320218120119'])(
		'should accept "%s" as a valid CNJ number',
		(text) => {
			expect(CaseNumber.isValid(text)).toBe(true)
		},
	)

	it.each([
		'',
		'123',
		'5449024-33.2021.8.12.011',
		'544902433202181201190',
		'5449024.33.2021.8.12.0119',
		'abcdefghijklmnopqrst',
	])('should reject "%s" as an invalid CNJ number', (text) => {
		expect(CaseNumber.isValid(text)).toBe(false)
	})
})
