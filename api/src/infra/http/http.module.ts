import { Module } from '@nestjs/common'
import { AuthenticateUseCase } from '@/domain/communications/application/use-cases/authenticate'
import { CreateAccountUseCase } from '@/domain/communications/application/use-cases/create-account'
import { CryptographyModule } from '../cryptography/cryptography.module'
import { DatabaseModule } from '../database/database.module'
import { AuthenticateController } from './controllers/authenticate.controller'
import { CreateAccountController } from './controllers/create-account.controller'
import { HealthCheckController } from './controllers/health-check.controller'

@Module({
	imports: [DatabaseModule, CryptographyModule],
	controllers: [
		HealthCheckController,
		CreateAccountController,
		AuthenticateController,
	],
	providers: [CreateAccountUseCase, AuthenticateUseCase],
})
export class HttpModule {}
