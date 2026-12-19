import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()
    const inputUser = String(username || '').trim().toLowerCase()
    const inputPass = String(password || '')

    const adminUser = (
      process.env.ADMIN_USERNAME || 'halah tours and travels'
    ).toLowerCase()
    const adminEmail = (
      process.env.ADMIN_EMAIL || 'admin@halahtravels.com'
    ).toLowerCase()
    const adminPass = process.env.ADMIN_PASSWORD || 'halah halah'

    let matchedUser: { email: string; name: string; role: string } | null = null

    if (
      (inputUser === adminUser || inputUser === adminEmail) &&
      inputPass === adminPass
    ) {
      matchedUser = {
        email: adminEmail,
        name: 'HALAH Tours & Travels',
        role: 'OWNER',
      }
    } else {
      const dbUser = await prisma.user.findFirst({
        where: {
          active: true,
          OR: [{ email: inputUser }, { name: inputUser }],
        },
      })
      const staffPass = process.env.STAFF_PASSWORD || adminPass
      if (dbUser && inputPass === staffPass) {
        matchedUser = {
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
        }
      }
    }

    if (!matchedUser) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      )
    }

    const token = await signSession(matchedUser)
    const res = NextResponse.json({ ok: true, user: matchedUser })
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch (err) {
    console.error('POST /api/auth/login error:', err)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
