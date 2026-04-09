import type { ComponentType } from 'react'
import { MediumAccessHelper } from './tools/MediumAccessHelper'
import { TeraboxLinkHelper } from './tools/TeraboxLinkHelper'
import { TelegramLinkHelper } from './tools/TelegramLinkHelper'
import { UtilitiesDevPack } from './tools/UtilitiesDevPack'
import { YouTubeLinkHelper } from './tools/YouTubeLinkHelper'

export type ToolId = 'medium' | 'youtube' | 'telegram' | 'terabox' | 'utilities'

export type ToolDefinition = {
  id: ToolId
  label: string
  description?: string
  Component: ComponentType
}

export const tools: ToolDefinition[] = [
  {
    id: 'medium',
    label: 'Medium',
    description:
      'Helps you work with Medium links and suggests legitimate ways to access an article.',
    Component: MediumAccessHelper,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    description:
      'Normalizes YouTube URLs and generates canonical / embed / thumbnail links (no downloading).',
    Component: YouTubeLinkHelper,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    description:
      'Normalizes Telegram links into browser-friendly https://t.me/... forms (no private fetching).',
    Component: TelegramLinkHelper,
  },
  {
    id: 'terabox',
    label: 'Terabox',
    description: 'Normalizes Terabox share links (link helper only).',
    Component: TeraboxLinkHelper,
  },
  {
    id: 'utilities',
    label: 'Utilities',
    description: 'JWT decode (no verify), SHA-256 hash, and UUID generator.',
    Component: UtilitiesDevPack,
  },
]
