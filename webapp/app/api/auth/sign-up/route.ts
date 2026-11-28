import { signUp } from '@/lib/auth/auth-service'
import {
	readJsonBody,
	respondWithValidationError,
} from '@/lib/http/route-response'
import { signUpRequestSchema } from '@/lib/validations/auth'

export const POST = async (request: Request) => {
	const parsed = signUpRequestSchema.safeParse(await readJsonBody(request))

	if (!parsed.success) return respondWithValidationError(parsed.error)

	return signUp(parsed.data)
}
