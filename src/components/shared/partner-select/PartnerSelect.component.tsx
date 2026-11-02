import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'
import type { Partner } from '@/redux/types/Partner.type'

type PartnerSelectProps = {
	partners: Partner[]
	value: string | null
	onChange: (partnerRef: string) => void
}

function PartnerSelect({ partners, value, onChange }: PartnerSelectProps) {
	return (
		<SearchableSelect
			className="w-48 bg-card"
			aria-label="Partner"
			value={value ?? undefined}
			options={partners.map(partner => ({ value: partner.ref, label: partner.name }))}
			placeholder="Choose a partner…"
			searchPlaceholder="Search partners"
			disabled={partners.length <= 1}
			onValueChange={onChange}
		/>
	)
}

export default PartnerSelect
