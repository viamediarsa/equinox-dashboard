import { describe, expect, it } from 'vitest'
import { EMPTY_CAMPAIGN_FORM, parseCampaignForm } from './Campaigns.helper'

describe('parseCampaignForm', () => {
	it('requires both dates, because Equinox rejects a campaign without them', () => {
		const { campaign, errors } = parseCampaignForm({ ...EMPTY_CAMPAIGN_FORM, name: 'Summer' })

		expect(campaign).toBeNull()
		expect(errors.start_at).toBeDefined()
		expect(errors.end_at).toBeDefined()
	})

	it('builds the payload from a valid form', () => {
		const { campaign } = parseCampaignForm({
			...EMPTY_CAMPAIGN_FORM,
			name: ' Summer ',
			start_at: '2027-01-01',
			end_at: '2027-01-31',
		})

		expect(campaign?.name).toBe('Summer')
		expect(campaign?.start_at).toBe(new Date('2027-01-01T00:00:00').toISOString())
	})
})
