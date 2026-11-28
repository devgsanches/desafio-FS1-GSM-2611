import { signIn } from '@/lib/auth/auth-service'
import {
	readJsonBody,
	respondWithValidationError,
} from '@/lib/http/route-response'
import { signInSchema } from '@/lib/validations/auth'

export const POST = async (request: Request) => {
	const parsed = signInSchema.safeParse(await readJsonBody(request))

	if (!parsed.success) return respondWithValidationError(parsed.error)

	return signIn(parsed.data)
}
