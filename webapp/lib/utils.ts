import { createCn } from 'cn/config'

export const cn = createCn({
	extend: {
		classGroups: {
			'font-size': [
				{ text: ['body-01', 'body-02', 'body-03', 'heading-05', 'heading-06'] },
			],
		},
	},
})
