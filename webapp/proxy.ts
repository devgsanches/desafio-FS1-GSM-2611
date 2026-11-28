import { type NextRequest, NextResponse } from 'next/server'
import { AUTH_ROUTES, SESSION_COOKIE_NAME } from '@/lib/auth/constants'

const GUEST_ONLY_ROUTES: string[] = [AUTH_ROUTES.signIn, AUTH_ROUTES.signUp]

export const proxy = (request: NextRequest) => {
	const { pathname } = request.nextUrl
	const hasSession = request.cookies.has(SESSION_COOKIE_NAME)
	const isGuestOnlyRoute = GUEST_ONLY_ROUTES.includes(pathname)

	if (isGuestOnlyRoute && hasSession) {
		return NextResponse.redirect(new URL(AUTH_ROUTES.home, request.url))
	}

	if (!isGuestOnlyRoute && !hasSession) {
		return NextResponse.redirect(new URL(AUTH_ROUTES.signIn, request.url))
	}

	return NextResponse.next()
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
}
