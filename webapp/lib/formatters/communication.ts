import type { Recipient } from '@/lib/types/communication'

export const formatRecipients = (recipients: Recipient[]) =>
	recipients.map((recipient) => recipient.name).join(', ')

export const formatCaseTitle = (caseNumber: string, caseClass: string) =>
	`${caseNumber} - ${caseClass}`
