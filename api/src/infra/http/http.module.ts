import { Module } from '@nestjs/common'
import { AuthenticateUseCase } from '@/domain/communications/application/use-cases/authenticate'
import { CreateAccountUseCase } from '@/domain/communications/application/use-cases/create-account'
import { FetchCommunicationsUseCase } from '@/domain/communications/application/use-cases/fetch-communications'
import { FetchCourtsUseCase } from '@/domain/communications/application/use-cases/fetch-courts'
import { GetCaseDetailsUseCase } from '@/domain/communications/application/use-cases/get-case-details'
import { GetUserProfileUseCase } from '@/domain/communications/application/use-cases/get-user-profile'
import { SummarizeCommunicationUseCase } from '@/domain/communications/application/use-cases/summarize-communication'
import { CryptographyModule } from '../cryptography/cryptography.module'
import { DatabaseModule } from '../database/database.module'
import { SummarizerModule } from '../summarizer/summarizer.module'
import { AuthenticateController } from './controllers/authenticate.controller'
import { CreateAccountController } from './controllers/create-account.controller'
import { FetchCommunicationsController } from './controllers/fetch-communications.controller'
import { FetchCourtsController } from './controllers/fetch-courts.controller'
import { GetCaseDetailsController } from './controllers/get-case-details.controller'
import { GetUserProfileController } from './controllers/get-user-profile.controller'
import { HealthCheckController } from './controllers/health-check.controller'
import { SummarizeCommunicationController } from './controllers/summarize-communication.controller'

@Module({
	imports: [DatabaseModule, CryptographyModule, SummarizerModule],
	controllers: [
		HealthCheckController,
		CreateAccountController,
		AuthenticateController,
		GetUserProfileController,
		FetchCourtsController,
		FetchCommunicationsController,
		GetCaseDetailsController,
		SummarizeCommunicationController,
	],
	providers: [
		CreateAccountUseCase,
		AuthenticateUseCase,
		GetUserProfileUseCase,
		FetchCourtsUseCase,
		FetchCommunicationsUseCase,
		GetCaseDetailsUseCase,
		SummarizeCommunicationUseCase,
	],
})
export class HttpModule {}
