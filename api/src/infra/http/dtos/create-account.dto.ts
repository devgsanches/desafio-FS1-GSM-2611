import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator'

export class CreateAccountRequestDTO {
	@ApiProperty({
		description: 'User name',
	})
	@IsString()
	@IsNotEmpty()
	name: string

	@ApiProperty({
		description: 'User email',
	})
	@IsEmail()
	@IsNotEmpty()
	email: string

	@ApiProperty({
		description: 'User password (at least 8 characters)',
	})
	@IsString()
	@IsNotEmpty()
	@MinLength(8)
	password: string
}
