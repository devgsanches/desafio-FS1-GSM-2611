import { NextResponse } from 'next/server'
import { clearSessionCookie } from '@/lib/auth/session-cookie'
import { HTTP_STATUS } from '@/lib/http/http-status'

export const POST = async () => {
	await clearSessionCookie()

	return new NextResponse(null, { status: HTTP_STATUS.noContent })
}
