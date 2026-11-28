import { Module } from '@nestjs/common'

import { Summarizer } from '@/domain/communications/application/summarizer/summarizer'
import { HeuristicSummarizer } from './heuristic-summarizer'

@Module({
	providers: [{ provide: Summarizer, useClass: HeuristicSummarizer }],
	exports: [Summarizer],
})
export class SummarizerModule {}
