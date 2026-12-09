import { PROFILE_LINK_PLATFORMS, buildPublicProfileLinks, parseProfileLinkList } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'

const MAXIMUM_LINK_LENGTH = 500

function readLinkInputs(body: { links?: unknown }) {
  if (!Array.isArray(body.links)) return null
  if (body.links.length > PROFILE_LINK_PLATFORMS.length) return null
  if (!body.links.every(link => typeof link === 'string' && link.length <= MAXIMUM_LINK_LENGTH)) return null
  return body.links as string[]
}

export async function PUT(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const inputs = readLinkInputs(await request.json().catch(() => ({})))
  if (!inputs) return NextResponse.json({ error: `Envie até ${PROFILE_LINK_PLATFORMS.length} links, um por plataforma, cada um com até ${MAXIMUM_LINK_LENGTH} caracteres` }, { status: 400 })
  const parsed = parseProfileLinkList(inputs)
  if (parsed.error !== undefined) return NextResponse.json({ error: parsed.error }, { status: 400 })
  await prisma.$transaction([
    prisma.profileLink.deleteMany({ where: { userId: session.userId } }),
    prisma.profileLink.createMany({ data: parsed.links.map(link => ({ userId: session.userId, ...link })) }),
  ])
  return NextResponse.json({ links: buildPublicProfileLinks(parsed.links) })
}
