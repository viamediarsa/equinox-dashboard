import { describe, expect, it } from 'vitest'
import { EquinoxMapper } from './Equinox.mapper'

describe('EquinoxMapper.toCampaignDetail', () => {
	it("reads the grand prize and terms from the campaign's properties", () => {
		const campaign = EquinoxMapper.toCampaignDetail({
			campaign: { ref: 'c1', name: 'Summer', conversion: 0, startAt: '2027-01-01' },
			properties: [
				{ name: 'grandPrize', value: 'A car' },
				{ name: 'termsAndConditions', value: 'https://example.com/terms' },
			],
		})

		expect(campaign.properties).toEqual({
			grand_prize: 'A car',
			terms_url: 'https://example.com/terms',
		})
	})
})
