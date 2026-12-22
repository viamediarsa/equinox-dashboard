import { useEffect, useState } from 'react'
import CountdownBlock from '@/components/routes/content/CountdownBlock.component'
import type { CountdownFormat } from '@/redux/types/Content.type'

type CountdownBlockContainerProps = {
	title: string
	endDate: string
	format: CountdownFormat
}

// Ticks every second so the countdown element stays live on the canvas.
function CountdownBlockContainer(props: CountdownBlockContainerProps) {
	const [now, setNow] = useState(() => Date.now())

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 1000)
		return () => clearInterval(timer)
	}, [])

	return <CountdownBlock {...props} now={now} />
}

export default CountdownBlockContainer
