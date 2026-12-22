import { useEffect, type ComponentProps } from 'react'
import PageHeader from '@/components/shared/PageHeader.component'

// The page heading, plus the browser tab title.
function PageHeaderContainer(props: ComponentProps<typeof PageHeader>) {
	useEffect(() => {
		document.title = `${props.title} — Equinox`
	}, [props.title])

	return <PageHeader {...props} />
}

export default PageHeaderContainer
