import { Module } from '@nestjs/common'

import { CasesRepository } from '@/domain/communications/application/repositories/cases-repository'
import { CommunicationsRepository } from '@/domain/communications/application/repositories/communications-repository'
import { CourtsRepository } from '@/domain/communications/application/repositories/courts-repository'
import { UsersRepository } from '@/domain/communications/application/repositories/users-repository'

import { PrismaService } from './prisma/prisma.service'
import { PrismaCasesRepository } from './prisma/repositories/prisma-cases-repository'
import { PrismaCommunicationsRepository } from './prisma/repositories/prisma-communications-repository'
import { PrismaCourtsRepository } from './prisma/repositories/prisma-courts-repository'
import { PrismaUsersRepository } from './prisma/repositories/prisma-users-repository'

@Module({
	imports: [],
	providers: [
		PrismaService,
		{
			provide: UsersRepository,
			useClass: PrismaUsersRepository,
		},
		{
			provide: CourtsRepository,
			useClass: PrismaCourtsRepository,
		},
		{
			provide: CasesRepository,
			useClass: PrismaCasesRepository,
		},
		{
			provide: CommunicationsRepository,
			useClass: PrismaCommunicationsRepository,
		},
	],
	exports: [
		PrismaService,
		UsersRepository,
		CourtsRepository,
		CasesRepository,
		CommunicationsRepository,
	],
})
export class DatabaseModule {}
