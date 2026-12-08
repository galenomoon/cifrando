import { z } from 'zod'

export const memberRoleSchema = z.enum(['editor', 'viewer'])

export const MEMBER_ROLE_ERROR = 'Escolha o nível: “editor” (edita o repertório) ou “viewer” (só lê)'
