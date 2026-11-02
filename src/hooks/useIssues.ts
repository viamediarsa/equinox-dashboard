import { useMemo } from 'react'
import { useAppSelector } from './useAppSelector'
import { Health } from '@/utils/Health'

export const useIssues = () => {
	const partners = useAppSelector(state => state.partners.partners)
	const thresholds = useAppSelector(state => state.settings.thresholds)
	const acknowledged = useAppSelector(state => state.alerts.acknowledged)

	return useMemo(() => {
		const issues = Health.getAllIssues(partners ?? [], thresholds)
		const openIssues = issues.filter(issue => !acknowledged.includes(issue.id))

		return { issues, openIssues, acknowledged }
	}, [partners, thresholds, acknowledged])
}
